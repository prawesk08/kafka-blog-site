// Reader comments, kept in the D1 database (binding DB), in table `comments`.
//   GET  /api/comments?p=/2024/09/palpasa.html  -> the approved comments of that post, plus the human-check site key
//   POST /api/comments                           -> a new comment; it waits as "pending" until it is approved in /admin
//   GET  /api/comments/review?status=pending     -> admin list (signed-in editors only)
//   POST /api/comments/review {ids, action}      -> approve / hide / delete / back to pending (signed-in editors only)
// Nothing a reader sends is shown on the site until it is approved. A new comment must pass Cloudflare Turnstile
// (the "are you human" check): TURNSTILE_SITE_KEY is a public var, TURNSTILE_SECRET a Worker secret. Without the
// secret the form says comments are closed, so the site never takes unchecked comments.
<<<<<<< HEAD
// Each new comment is also emailed to NOTIFY_EMAIL (a Worker secret, a verified Email Routing address) through the
// MAIL send_email binding. Without either, comments still wait in /admin as before.
import { EmailMessage } from 'cloudflare:email';
=======
>>>>>>> fea36227297ec818011c6865d13f524035563f5c

const J = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });

let READY = false;
async function schema(db) {
  if (READY) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT, path TEXT NOT NULL, name TEXT NOT NULL, body TEXT NOT NULL,
      created INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', reviewed INTEGER,
      ip TEXT NOT NULL DEFAULT '', country TEXT NOT NULL DEFAULT '', lang TEXT NOT NULL DEFAULT '')`),
    db.prepare('CREATE INDEX IF NOT EXISTS comments_path ON comments (path, status, created)'),
    db.prepare('CREATE INDEX IF NOT EXISTS comments_status ON comments (status, created)'),
  ]);
  READY = true;
}

// the post addresses that exist, from the build's index
let POSTS = null;
async function posts(env, url) {
  if (POSTS) return POSTS;
  const idx = await (await env.ASSETS.fetch(new URL('/_kidx.json', url))).json();
  POSTS = new Map(idx.map((p) => { let path = ''; try { path = new URL(p.u).pathname; } catch {} return [path, p]; }));
  return POSTS;
}

const clean = (s, max) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');
}

<<<<<<< HEAD
export async function comments(env, request, url, allowed, ctx) {
=======
export async function comments(env, request, url, allowed) {
>>>>>>> fea36227297ec818011c6865d13f524035563f5c
  const sub = url.pathname.replace(/^\/api\/comments\/?/, '');
  if (!env.DB) return J({ error: 'no database' }, 500);
  await schema(env.DB);
  if (sub === 'review') {
    if (!(await allowed(request))) return J({ error: 'not allowed' }, 401);
    return request.method === 'POST' ? review(env, request) : reviewList(env, url);
  }
  if (sub) return J({ error: 'not found' }, 404);
<<<<<<< HEAD
  if (request.method === 'POST') return add(env, request, url, ctx);
=======
  if (request.method === 'POST') return add(env, request, url);
>>>>>>> fea36227297ec818011c6865d13f524035563f5c
  if (request.method !== 'GET') return J({ error: 'GET or POST' }, 405);

  const path = String(url.searchParams.get('p') || '').split(/[?#]/)[0].slice(0, 200);
  const r = path ? await env.DB.prepare("SELECT id, name, body, created FROM comments WHERE path = ?1 AND status = 'approved' ORDER BY created LIMIT 200").bind(path).all() : { results: [] };
  return J({ comments: r.results || [], sitekey: env.TURNSTILE_SECRET ? env.TURNSTILE_SITE_KEY || '' : '' }, 200, { 'Cache-Control': 'public, max-age=30' });
}

<<<<<<< HEAD
async function add(env, request, url, ctx) {
=======
async function add(env, request, url) {
>>>>>>> fea36227297ec818011c6865d13f524035563f5c
  // only the site's own pages may send comments
  const origin = request.headers.get('Origin') || '';
  if (origin && origin !== url.origin) return J({ error: 'wrong site' }, 403);
  if (!env.TURNSTILE_SECRET) return J({ error: 'closed', msg: 'Comments are not open yet.' }, 503);
  let b;
  try { b = JSON.parse(await request.text()); } catch { return J({ error: 'bad request' }, 400); }
  // a hidden field people never see; robots that fill every box are told "thanks" and dropped
  if (b.website) return J({ ok: true });

  const path = String(b.p || '').split(/[?#]/)[0].slice(0, 200);
  const post = (await posts(env, url)).get(path);
  if (!post) return J({ error: 'no such post' }, 400);
  const name = clean(b.name, 60).replace(/\s+/g, ' ');
  const body = clean(b.body, 3000);
  if (body.length < 2) return J({ error: 'empty', msg: 'Please write a comment first.' }, 400);
  if ((body.match(/https?:\/\/|www\./gi) || []).length > 2) return J({ error: 'links', msg: 'Please keep it to two links or fewer.' }, 400);

  // the human check
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', String(b.token || ''));
  if (ip) form.append('remoteip', ip);
  let ok = false;
  try {
    const v = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form })).json();
    ok = !!v.success;
  } catch {}
  if (!ok) return J({ error: 'check', msg: 'The human check did not go through. Please try it again.' }, 400);

  // at most 5 comments an hour and 20 a day from one address; the address itself is never stored, only a hash of it
  const who = await sha(ip + '|' + env.TURNSTILE_SECRET);
  const now = Math.floor(Date.now() / 1000);
  const [hour, dayN, dup] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM comments WHERE ip = ?1 AND created > ?2').bind(who, now - 3600),
    env.DB.prepare('SELECT COUNT(*) AS n FROM comments WHERE ip = ?1 AND created > ?2').bind(who, now - 86400),
    env.DB.prepare('SELECT COUNT(*) AS n FROM comments WHERE path = ?1 AND body = ?2').bind(path, body),
  ]);
  if (dup.results[0].n) return J({ ok: true });
  if (hour.results[0].n >= 5 || dayN.results[0].n >= 20) return J({ error: 'slow', msg: 'Thank you! That is a lot of comments for now. Please try again later.' }, 429);

  const country = String((request.cf && request.cf.country) || '').slice(0, 4);
  const lang = (post.l || []).includes('lang-ne') ? 'ne' : 'en';
  await env.DB.prepare('INSERT INTO comments (path, name, body, created, ip, country, lang) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(path, name, body, now, who, country, lang).run();
<<<<<<< HEAD
  if (env.MAIL && env.NOTIFY_EMAIL && ctx) ctx.waitUntil(notify(env, url, { path, name, body, country, title: post.t || path }));
=======
>>>>>>> fea36227297ec818011c6865d13f524035563f5c
  return J({ ok: true });
}

async function reviewList(env, url) {
  const status = ['pending', 'approved', 'hidden'].includes(url.searchParams.get('status')) ? url.searchParams.get('status') : 'pending';
  const [rows, counts] = await env.DB.batch([
    env.DB.prepare('SELECT id, path, name, body, created, reviewed, country, lang, status FROM comments WHERE status = ?1 ORDER BY created DESC LIMIT 300').bind(status),
    env.DB.prepare('SELECT status, COUNT(*) AS n FROM comments GROUP BY status'),
  ]);
  const n = { pending: 0, approved: 0, hidden: 0 };
  for (const r of counts.results || []) n[r.status] = r.n;
  return J({ status, counts: n, comments: rows.results || [] });
}

async function review(env, request) {
  let b;
  try { b = JSON.parse(await request.text()); } catch { return J({ error: 'bad request' }, 400); }
  const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).map(Number).filter((x) => Number.isInteger(x) && x > 0).slice(0, 200);
  const to = { approve: 'approved', hide: 'hidden', pending: 'pending' }[b.action];
  if (!ids.length || (!to && b.action !== 'delete')) return J({ error: 'bad request' }, 400);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.batch(ids.map((id) => b.action === 'delete'
    ? env.DB.prepare('DELETE FROM comments WHERE id = ?1').bind(id)
    : env.DB.prepare('UPDATE comments SET status = ?1, reviewed = ?2 WHERE id = ?3').bind(to, now, id)));
  return J({ ok: true, done: ids.length });
}
<<<<<<< HEAD

// ---------- the email to बासभ about a new comment ----------
const FROM = 'comments@kafka.blog';
const b64 = (s) => { const b = new TextEncoder().encode(s); let x = ''; for (let i = 0; i < b.length; i++) x += String.fromCharCode(b[i]); return btoa(x); };
const head = (s) => '=?UTF-8?B?' + b64(s) + '?=';
async function notify(env, url, c) {
  try {
    const site = 'https://www.kafka.blog';
    const text = [
      `${c.name || 'A reader'} left a comment on "${c.title}"${c.country ? ' (from ' + c.country + ')' : ''}:`,
      '',
      c.body,
      '',
      'It is waiting for you. Approve or hide it here:',
      site + '/admin/next/#/comments',
      '',
      'The post: ' + site + c.path,
    ].join('\n');
    const raw = [
      `From: ${head('kafka.blog comments')} <${FROM}>`,
      `To: <${env.NOTIFY_EMAIL}>`,
      `Subject: ${head('New comment: ' + c.title)}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${crypto.randomUUID()}@kafka.blog>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      b64(text).replace(/.{76}/g, '$&\r\n'),
    ].join('\r\n');
    await env.MAIL.send(new EmailMessage(FROM, env.NOTIFY_EMAIL, raw));
  } catch (e) { console.warn('comment email failed: ' + e.message); }
}
=======
>>>>>>> fea36227297ec818011c6865d13f524035563f5c
