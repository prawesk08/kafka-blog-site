// Automatic narration. Run by .github/workflows/narrate.yml after every publish (push to astro-migration).
//
// For each published post it decides whether a recording is needed:
//   - the post is dated on/after config.since and has no narration yet, or
//   - it was recorded by this script before and its text has changed since (hash `h` in the manifest), or
//   - it was named with --path (the admin's "Record again" button).
// Hand-made narrations (manifest entries without `h`) are never replaced unless named with --path.
//
// Then, for the female and male voice, it cleans the post text, records it (Azure for English essays, Gemini for
// Nepali and for poems; see narration/config.mjs), joins the pieces into one MP3 with ffmpeg, uploads it to the R2
// bucket behind audio.kafka.blog under a NEW file name, and finally writes manifest.json (old copy kept under
// manifest-backups/) and asks Cloudflare to rebuild the site.
//
// Usage: node scripts/narrate.mjs [--dry-run] [--path /2026/12/some-post.html] [--limit 5]
// Secrets come only from environment variables (GitHub Actions secrets), never from files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { parseHTML } from 'linkedom';
import config from '../narration/config.mjs';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const DRY = flag('--dry-run');
const ONLY = opt('--path') || process.env.NARRATE_PATH || '';
// Test mode: record the named post into this folder only. Nothing is uploaded, the manifest and the site stay as they are.
const SAMPLE = opt('--sample-out') || '';
const LIMIT = Number(opt('--limit') || process.env.NARRATE_LIMIT || 20);
const env = process.env;
const BUCKET = env.R2_BUCKET || 'kafka-audio';
const R2 = env.R2_ACCOUNT_ID ? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com` : '';
const RATE = 24000; // both engines give 24 kHz, 16-bit, mono PCM
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

// ---------- posts ----------
const walk = (d) => (fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])) : []);
function loadPosts() {
  return walk('content/posts').filter((f) => f.endsWith('.html')).map((f) => {
    const raw = fs.readFileSync(f, 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!m) return null;
    const fm0 = yaml.load(m[1]) || {};
    const fm = { ...fm0, ...(fm0.settings || {}) };
    if (fm.draft) return null;
    const p = '/' + path.relative('content/posts', f).replace(/\\/g, '/');
    const labels = [].concat(fm.labels || [], fm.tags || [], fm.category || [], fm.language || []).map(String);
    return { file: f, path: p, slug: path.basename(p, '.html'), title: String(fm.title ?? ''), date: new Date(fm.date), labels, body: m[2] };
  }).filter(Boolean);
}

const dev = (s) => (String(s).match(/[ऀ-ॿ]/g) || []).length;
function langOf(post) {
  if (post.labels.includes('lang-ne') || post.labels.includes('Nepali')) return 'ne';
  if (post.labels.includes('lang-en') || post.labels.includes('English')) return 'en';
  const t = post.title + post.body.replace(/<[^>]+>/g, ' ').slice(0, 4000);
  return dev(t) > t.replace(/\s/g, '').length * 0.3 ? 'ne' : 'en';
}
// Same label rules as the post layout in kafka-core.js (poem layout vs story/letter/article).
function roleOf(post) {
  const L = post.labels.join('|');
  const poetry = /(^|\|)(Poetry|Nepali Poetry|English Poetry|Songs|कविता|गीत)(\||$)/i.test(L) || /class="verse"/.test(post.body);
  if (poetry) return 'poem';
  if (/(^|\|)(Letters?|चिठी|पत्र)(\||$)/i.test(L)) return 'letter';
  if (/(^|\|)(Stories|Story|कथा)(\||$)/i.test(L)) return 'story';
  if (/(^|\|)Monologues(\||$)/i.test(L) && !/(^|\|)Articles?(\||$)/i.test(L)) return 'poem';
  return 'editorial';
}

// ---------- text ----------
// Stop reading at these headings (the rest is references / further reading).
const STOP = /^(references?|sources|bibliography|further reading|read (also|next)|सन्दर्भ|स्रोत|यो पनि पढ्नुहोस्|थप पढ्नुहोस्)/i;
// Skip these sections up to the next heading.
const SKIP = /^(faqs?|frequently asked|questions people ask|धेरैले सोध्ने|प्रायः सोधिने)/i;
const clean = (s) => s.replace(/ /g, ' ').replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();

export function narrationText(post, role) {
  const { document } = parseHTML(`<!doctype html><html><body><main>${post.body}</main></body></html>`);
  const main = document.querySelector('main');
  main.querySelectorAll('script,style,noscript,figure,figcaption,img,video,audio,iframe,svg,table,sup,button,form,.caption,.kafka-note,.kafka-excerpt,.kcover-cap,.kafka-cover,.kpg-own,[style*="display:none"],[style*="display: none"]').forEach((e) => e.remove());
  // "In short" / छोटकरीमा box
  main.querySelectorAll('strong,b').forEach((s) => {
    if (/^(in short|छोटकरीमा)$/i.test(s.textContent.trim())) { const box = s.closest('div') || s.closest('p'); if (box && box !== main) box.remove(); }
  });
  main.querySelectorAll('br').forEach((b) => b.replaceWith(document.createTextNode('\n')));
  const BLOCK = 'h1,h2,h3,h4,h5,p,li,blockquote,pre';
  const out = [];
  let skipLevel = 0; // inside a skipped section until a heading of the same or a higher level
  for (const el of main.querySelectorAll(BLOCK)) {
    if (el.parentElement && el.parentElement.closest(BLOCK)) continue; // nested: the outer block already has it
    const t = clean(el.textContent);
    if (!t) continue;
    const level = /^H(\d)$/.exec(el.tagName);
    if (level) {
      const n = Number(level[1]);
      if (skipLevel && n > skipLevel) continue;
      skipLevel = 0;
      if (STOP.test(t)) break;
      if (SKIP.test(t)) { skipLevel = n; continue; }
    }
    if (skipLevel) continue;
    out.push(role === 'poem' ? t.replace(/\n{2,}/g, '\n') : t.replace(/\n+/g, ' '));
  }
  if (!out.length) out.push(...clean(main.textContent).split(/\n{2,}/).filter(Boolean));
  const title = clean(post.title);
  return [title, ...out].filter((x, i, a) => x && !(i > 0 && x === a[0]));
}

// Pieces of about `max` characters, split only between paragraphs (or sentences when one paragraph is too long).
function pieces(paras, max) {
  const out = []; let cur = [];
  const len = (a) => a.join('\n\n').length;
  const push = (p) => { if (cur.length && len([...cur, p]) > max) { out.push(cur); cur = []; } cur.push(p); };
  for (const p of paras) {
    if (p.length <= max) { push(p); continue; }
    let s = '';
    for (const sent of p.split(/(?<=[.!?।॥])\s+/)) { if (s && (s + ' ' + sent).length > max) { push(s); s = ''; } s = s ? s + ' ' + sent : sent; }
    if (s) push(s);
  }
  if (cur.length) out.push(cur);
  return out;
}

// ---------- engines ----------
async function withRetry(what, fn) {
  for (let i = 0; ; i++) {
    try { return await fn(); } catch (e) {
      if (i >= 4 || e.fatal) throw new Error(`${what}: ${e.message}`);
      const wait = (e.retryAfter || 2 ** i * 5) * 1000;
      log(`  ${what} failed (${e.message}), trying again in ${wait / 1000}s`);
      await sleep(wait);
    }
  }
}
const httpErr = (r, body) => { const e = new Error(`HTTP ${r.status} ${String(body).slice(0, 200)}`); e.fatal = r.status === 400 || r.status === 401 || r.status === 403; e.retryAfter = Number(r.headers.get('retry-after')) || 0; return e; };
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function azure(paras, voice, lang) {
  const url = `https://${env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang === 'ne' ? 'ne-NP' : 'en-US'}"><voice name="${voice}"><prosody rate="${config.azure.rate}">${paras.map(xml).join('<break time="700ms"/>')}</prosody></voice></speak>`;
  return withRetry('Azure', async () => {
    const r = await fetch(url, { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY, 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'raw-24khz-16bit-mono-pcm', 'User-Agent': 'kafka-narrate' }, body: ssml, signal: AbortSignal.timeout(180000) });
    if (!r.ok) throw httpErr(r, await r.text());
    return Buffer.from(await r.arrayBuffer());
  });
}

async function gemini(paras, voice, lang, role) {
  const g = config.gemini;
  const style = g.style[role === 'poem' ? 'poem' : 'prose'][lang] || g.style.prose.en;
  const text = paras.join('\n\n');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${g.model}:generateContent`;
  const body = { contents: [{ parts: [{ text: `${style}\n\n${text}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } };
  return withRetry('Gemini', async () => {
    const r = await fetch(url, { method: 'POST', headers: { 'x-goog-api-key': env.GEMINI_API_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(300000) });
    const t = await r.text();
    if (!r.ok) throw httpErr(r, t);
    const part = JSON.parse(t).candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (!part) throw new Error('no audio in the answer');
    const pcm = Buffer.from(part.inlineData.data, 'base64');
    // Guard against a reading that stopped early or ran on: speech is roughly 8-25 characters a second.
    const sec = pcm.length / (RATE * 2), chars = text.length;
    if (chars > 200 && (sec < chars / 40 || sec > chars / 4)) throw new Error(`audio length looks wrong (${sec.toFixed(0)} s for ${chars} characters)`);
    return pcm;
  });
}

const silence = (ms) => Buffer.alloc(Math.round((RATE * ms) / 1000) * 2);

async function record(paras, engine, voice, lang, role) {
  const max = engine === 'azure' ? 3000 : lang === 'ne' ? 1800 : 2500;
  const parts = pieces(paras, max), out = [];
  for (const [i, chunk] of parts.entries()) {
    log(`    piece ${i + 1}/${parts.length} (${chunk.join('').length} characters)`);
    out.push(engine === 'azure' ? await azure(chunk, voice, lang) : await gemini(chunk, voice, lang, role));
    out.push(silence(role === 'poem' ? 1200 : 700));
  }
  return Buffer.concat([silence(300), ...out]);
}

function toMp3(pcm, file) {
  const raw = file + '.pcm';
  fs.writeFileSync(raw, pcm);
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', raw,
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '24000', '-codec:a', 'libmp3lame', '-b:a', '64k', file]);
  fs.unlinkSync(raw);
}

// ---------- R2 (S3 API via the aws command line, preinstalled on GitHub runners) ----------
const s3 = (...a) => execFileSync('aws', ['s3', ...a, '--endpoint-url', R2, '--only-show-errors'], { env: { ...env, AWS_ACCESS_KEY_ID: env.R2_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY: env.R2_SECRET_ACCESS_KEY, AWS_DEFAULT_REGION: 'auto' }, encoding: 'utf8' });
async function readManifest(tmp) {
  if (env.NARRATE_MANIFEST) return JSON.parse(fs.readFileSync(env.NARRATE_MANIFEST, 'utf8')); // local testing only
  if (R2 && env.R2_ACCESS_KEY_ID) {
    const f = path.join(tmp, 'manifest.json');
    s3('cp', `s3://${BUCKET}/manifest.json`, f);
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  }
  const r = await fetch('https://audio.kafka.blog/manifest.json?t=' + Date.now());
  if (!r.ok) throw new Error('could not read manifest.json: HTTP ' + r.status);
  return r.json();
}
const upload = (file, key, type, cache) => s3('cp', file, `s3://${BUCKET}/${key}`, '--content-type', type, '--cache-control', cache);

// ---------- main ----------
const missing = (names) => names.filter((n) => !env[n]);
async function main() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'narrate-'));
  const manifest = SAMPLE ? {} : await readManifest(tmp);
  const posts = loadPosts();
  const since = new Date(config.since);
  const todo = [];
  for (const post of posts) {
    if (ONLY && post.path !== ONLY) continue;
    const lang = langOf(post), role = roleOf(post), engine = config.engineFor(role, lang);
    const voices = engine === 'azure' ? config.azure : config.gemini;
    const paras = narrationText(post, role);
    const h = crypto.createHash('sha256').update(JSON.stringify([paras, engine, voices.f, voices.m, engine === 'gemini' ? config.gemini.model : config.azure.rate])).digest('hex').slice(0, 10);
    const e = manifest[post.path];
    let why = '';
    if (ONLY) why = 'asked for';
    else if (!e && post.date >= since) why = 'new post';
    else if (e && e.h && e.h !== h) why = 'text changed';
    if (why) todo.push({ post, lang, role, engine, voices, paras, h, why });
  }
  if (ONLY && !todo.length) throw new Error(`no published post at ${ONLY}`);
  log(`${posts.length} posts, ${todo.length} to record${todo.length > LIMIT ? ` (doing the first ${LIMIT} this run)` : ''}.`);
  const run = todo.slice(0, LIMIT);
  for (const t of run) log(`- ${t.post.path}: ${t.why}, ${t.lang} ${t.role} -> ${t.engine} (${t.voices.f} / ${t.voices.m}), ${t.paras.join('').length} characters`);
  if (DRY || !run.length) { if (DRY && run[0]) log('\nFirst paragraphs of the first one:\n' + run[0].paras.slice(0, 4).join('\n\n')); return; }

  const need = SAMPLE ? [] : ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY'];
  if (run.some((t) => t.engine === 'azure')) need.push('AZURE_SPEECH_KEY', 'AZURE_SPEECH_REGION');
  if (run.some((t) => t.engine === 'gemini')) need.push('GEMINI_API_KEY');
  const gone = missing(need);
  if (gone.length) throw new Error('These GitHub secrets are not set yet: ' + gone.join(', '));

  const done = [];
  for (const t of run) {
    log(`\nRecording ${t.post.path}`);
    try {
      const entry = { slug: t.post.slug, l: t.lang, role: t.role };
      for (const v of ['f', 'm']) {
        log(`  ${v === 'f' ? 'female' : 'male'} voice: ${t.voices[v]}`);
        const pcm = await record(t.paras, t.engine, t.voices[v], t.lang, t.role);
        const key = `${t.lang}/${t.post.slug}-${v}-${t.h}.mp3`; // new name for every new recording: old copies in caches never get in the way
        const file = path.join(tmp, path.basename(key));
        if (SAMPLE) { fs.mkdirSync(SAMPLE, { recursive: true }); toMp3(pcm, path.join(SAMPLE, `${t.post.slug}-${v}-${t.voices[v]}.mp3`)); log(`  saved (${Math.round(pcm.length / (RATE * 2))} s)`); continue; }
        toMp3(pcm, file);
        upload(file, key, 'audio/mpeg', 'public, max-age=31536000, immutable');
        entry[v] = key;
        entry['s' + v] = Math.round(pcm.length / (RATE * 2));
      }
      if (SAMPLE) { done.push(t.post.path); continue; }
      Object.assign(entry, { h: t.h, engine: t.engine, made: new Date().toISOString() });
      // write after every post, so a later failure never loses a finished recording
      const prev = manifest[t.post.path];
      manifest[t.post.path] = entry;
      const mf = path.join(tmp, 'manifest.json');
      fs.writeFileSync(mf, JSON.stringify(manifest));
      if (!done.length) upload(mf, `manifest-backups/manifest-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, 'application/json', 'no-store');
      upload(mf, 'manifest.json', 'application/json', 'public, max-age=120');
      done.push(t.post.path);
      log(`  done: ${entry.sf}s / ${entry.sm}s${prev ? ' (replaces ' + (prev.f || '') + ')' : ''}`);
    } catch (e) {
      console.error(`  could not record ${t.post.path}: ${e.message}`);
      process.exitCode = 1;
    }
  }

  if (done.length && env.DEPLOY_HOOK_URL && !SAMPLE) {
    const r = await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' }).catch((e) => ({ ok: false, status: e.message }));
    log(r.ok ? '\nAsked Cloudflare to rebuild the site.' : `\nCould not ask for a rebuild (${r.status}); the next publish will pick the narration up.`);
  }
  log(`\nRecorded ${done.length} of ${run.length}.`);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `### Narration\nRecorded ${done.length} of ${run.length}${todo.length > run.length ? ` (${todo.length - run.length} left for the next run)` : ''}.\n\n${done.map((p) => `- https://www.kafka.blog${p}`).join('\n')}\n`);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(e.message); process.exit(1); });
