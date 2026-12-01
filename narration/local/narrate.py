#!/usr/bin/env python3
"""Kafkaintherun local narration. Runs fully on this computer: no API, no key, no cost.

  python narrate.py post https://www.kafka.blog/2026/11/some-post.html   # female + male MP3 into out/
  python narrate.py text my-poem.txt --kind poem                         # narrate a text file
  python narrate.py serve                                                # open the page: paste text, press Narrate

English: Kokoro (voices af_heart / am_michael). Nepali: Piper (google speaker 16 / chitwan).
Reading styles (essay, story, poem) and the soft music under poems are set in STYLES below.
"""
import argparse, io, json, os, re, subprocess, sys, tempfile, threading, time, urllib.request, uuid
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
MODELS = HERE / 'models'
OUT = HERE / 'out'
MUSIC = HERE / 'music'          # drop your own .mp3/.wav/.m4a here; otherwise a soft pad is made
SR = 24000
RAW = 'https://raw.githubusercontent.com/prawesk08/kafka-blog-site/astro-migration/content/posts'

VOICES = {
    'en': {'f': ('kokoro', 'af_heart'), 'm': ('kokoro', 'am_michael')},
    'ne': {'f': ('piper', 'ne_NP-google-medium', 16), 'm': ('piper', 'ne_NP-chitwan-medium', None)},
}
# speed: 1 = normal. Pauses in seconds. music: volume under the voice (0 = none).
STYLES = {
    'essay': {'speed': {'en': 1.0, 'ne': 1.0}, 'para': 0.65, 'line': 0.0, 'title': 1.0, 'music': 0.0},
    'story': {'speed': {'en': 0.95, 'ne': 0.96}, 'para': 0.8, 'line': 0.0, 'title': 1.2, 'music': 0.0},
    'poem': {'speed': {'en': 0.86, 'ne': 0.9}, 'para': 1.3, 'line': 0.45, 'title': 1.6, 'music': 0.11},
}
# Nepali poems follow the sample readings: many small pauses inside the line, shorter stops at line and verse ends.
NE_PAUSE = {'poem': {'para': 0.7, 'line': 0.38, 'title': 1.0},
}

# ---------------------------------------------------------------- text
from text_rules import SKIP_HEADING as SKIP, SKIP_HEADING_ALSO, INTRO, filter_paragraphs, numbers_en, numbers_ne, times_en, times_ne
DEV = re.compile(r'[ऀ-ॿ]')


def clean(s):
    s = s.replace(' ', ' ').replace('‍', '').replace('‌', '')
    s = re.sub(r'[ \t]+', ' ', s)
    return re.sub(r' *\n *', '\n', s).strip()


def lang_of(text):
    t = re.sub(r'\s', '', text[:4000])
    return 'ne' if t and len(DEV.findall(t)) > 0.3 * len(t) else 'en'


def split_front(raw):
    m = re.match(r'^---\r?\n(.*?)\r?\n---\r?\n?(.*)$', raw, re.S)
    if not m:
        return {}, raw
    fm, labels, key = {}, [], None
    for line in m.group(1).splitlines():
        k = re.match(r'^(\w+):\s*(.*)$', line)
        if k:
            key = k.group(1)
            fm[key] = k.group(2).strip().strip('\'"').replace("''", "'")
        elif key in ('labels', 'tags') and line.strip().startswith('-'):
            labels.append(line.strip()[1:].strip().strip('\'"'))
    fm['labels'] = labels
    return fm, m.group(2)


def kind_of(labels, body):
    L = '|'.join(labels)
    if re.search(r'(^|\|)(Poetry|Nepali Poetry|English Poetry|Songs|कविता|गीत)(\||$)', L, re.I) or 'class="verse"' in body:
        return 'poem'
    if re.search(r'(^|\|)(Letters?|Stories|Story|चिठी|पत्र|कथा)(\||$)', L, re.I):
        return 'story'
    if re.search(r'(^|\|)Monologues(\||$)', L, re.I) and not re.search(r'(^|\|)Articles?(\||$)', L, re.I):
        return 'poem'
    return 'essay'


def html_paragraphs(body, kind):
    """Post HTML -> list of paragraphs to read (no captions, In short, FAQ, references)."""
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(body, 'html.parser')
    for e in soup.select('script,style,noscript,figure,figcaption,img,video,audio,iframe,svg,table,sup,button,form,'
                         '.caption,.kafka-note,.kafka-excerpt,.kcover-cap,.kafka-cover,.kpg-own'):
        e.decompose()
    for e in soup.find_all(style=re.compile(r'display:\s*none')):
        e.decompose()
    for s in soup.find_all(['strong', 'b']):
        if re.match(r'^(in short|छोटकरीमा)$', s.get_text().strip(), re.I):
            box = s.find_parent('div') or s.find_parent('p')
            if box:
                box.decompose()
    for br in soup.find_all('br'):
        br.replace_with('\n')
    blocks = ['h1', 'h2', 'h3', 'h4', 'h5', 'p', 'li', 'blockquote', 'pre']
    out, skip = [], 0
    for el in soup.find_all(blocks):
        if el.find_parent(blocks):
            continue
        t = clean(el.get_text())
        if not t:
            continue
        h = re.match(r'^h(\d)$', el.name)
        if h:
            n = int(h.group(1))
            if skip and n > skip:
                continue
            skip = 0
            if SKIP.match(t) or SKIP_HEADING_ALSO.match(t):
                skip = n
                continue
        if skip:
            continue
        out.append(re.sub(r'\n{2,}', '\n', t) if kind == 'poem' else re.sub(r'\n+', ' ', t))
    return filter_paragraphs(out)


def text_paragraphs(text, kind):
    paras = [clean(p) for p in re.split(r'\n\s*\n', text.replace('\r', '')) if clean(p)]
    return paras if kind == 'poem' else [re.sub(r'\n+', ' ', p) for p in paras]


def load_post(ref):
    """ref: a kafka.blog address, a /2026/11/slug.html path, or a local post file."""
    if os.path.exists(ref):
        raw, slug = Path(ref).read_text('utf8'), Path(ref).stem
    else:
        m = re.search(r'(/\d{4}/\d{2}/[^/?#]+\.html)', ref)
        if not m:
            sys.exit('Give a kafka.blog post address, e.g. https://www.kafka.blog/2026/11/my-post.html')
        slug = Path(m.group(1)).stem
        try:  # python.org builds for macOS ship without CA certificates; use certifi's when present
            import certifi, ssl; ctx = ssl.create_default_context(cafile=certifi.where())
        except ImportError:
            ctx = None
        raw = urllib.request.urlopen(RAW + m.group(1), timeout=30, context=ctx).read().decode('utf8')
    fm, body = split_front(raw)
    kind = kind_of(fm.get('labels', []), body)
    paras = html_paragraphs(body, kind)
    title = clean(fm.get('title', ''))
    labels = fm.get('labels', [])
    lang = 'ne' if ('lang-ne' in labels or 'Nepali' in labels) else 'en' if ('lang-en' in labels or 'English' in labels) else lang_of(title + ' '.join(paras))
    return {'slug': slug, 'title': title, 'kind': kind, 'lang': lang, 'paras': paras}


SENT = re.compile(r'(?<=[.!?।॥:;])\s+')


def pieces(par, limit=380):
    """One paragraph -> pieces short enough for the voice models, cut at sentence ends."""
    out, cur = [], ''
    for s in SENT.split(par):
        while len(s) > limit:  # a very long sentence: cut at a comma or a space
            cut = max(s.rfind(', ', 0, limit), s.rfind(' ', 0, limit))
            cut = cut if cut > 40 else limit
            out.append((cur + ' ' + s[:cut]).strip()); cur, s = '', s[cut:].lstrip(', ')
        if cur and len(cur) + len(s) + 1 > limit:
            out.append(cur); cur = s
        else:
            cur = (cur + ' ' + s).strip()
    if cur:
        out.append(cur)
    return out


def speakable(t, lang):
    """Make a line safe to read aloud: no spoken dashes, slashes, stars or bullets; numbers and years as words."""
    t = re.sub(r'https?://\S+', '', t)
    t = re.sub(r'\s*[·•|]\s*', ', ', t)  # 'A · B · C' lists (related posts) keep a pause between items
    if lang == 'ne':
        from nepali_speech_prep import normalize_nepali_for_speech
        t = numbers_ne(times_ne(t))
        t = normalize_nepali_for_speech(t, drop_english_parens=True, keep_verse_pauses=True)
        return re.sub(r'\s+', ' ', t).strip(' ,')
    t = re.sub(r'[“”«»]', '"', t).replace('’', "'").replace('‘', "'").replace('…', '...')
    t = numbers_en(times_en(t))                                        # clock times, years, dates and numbers as words
    t = re.sub(r'\bBasava\b', 'Baasub', t)                             # the author's name, said baa-sa-bh
    t = re.sub(r'\s*[—–]\s*', ', ', t)                                # dashes become a short pause
    t = re.sub(r'\s+-+\s+', ', ', t)
    t = re.sub(r'(?m)-+\s*$', '', t)                                   # a dash ending a line of verse
    t = re.sub(r'(?<=\w)-+\s+(?=\S)', ', ', t)                          # 'simple- I love you': a dash stuck to a word
    t = re.sub(r'\s+-+(?=\w)', ', ', t)
    t = re.sub(r'\s*[()]\s*', ', ', t)                                  # brackets become short pauses
    t = re.sub(r'(?<=\w)\s*:\s*', ', ', t)                              # a colon is a pause, never a word
    t = t.replace('"', '')
    t = re.sub(r'\.{2,}', '.', t)                                      # '..' and '...' are one stop
    t = re.sub(r'(?<=\w)\s*/\s*(?=\w)', ' or ', t).replace('/', ' ')
    t = re.sub(r'[*_~`^|#•·▪◦‣<>\\\[\]{}]', ' ', t)
    t = t.replace('&', ' and ').replace('%', ' percent').replace('+', ' plus ').replace('=', ' equals ')
    t = re.sub(r'\bBCE\b', 'B C E', t)
    t = re.sub(r'\bCE\b', 'C E', t)
    t = re.sub(r'\bc\.\s*(?=\d)', 'around ', t)
    t = re.sub(r'\s+([,.;:!?])', r'\1', t)
    t = re.sub(r'(,\s*){2,}', ', ', t)
    t = re.sub(r',\s*([.;!?])', r'\1', t)
    return re.sub(r'\s+', ' ', t).strip(' ,')


# ---------------------------------------------------------------- voices
_engines = {}
_lock = threading.Lock()


def need(path):
    if not path.exists():
        sys.exit(f'Missing voice file: {path}\nRun  ./setup.sh  once to download the voices.')
    return str(path)


def kokoro():
    if 'kokoro' not in _engines:
        from kokoro_onnx import Kokoro
        _engines['kokoro'] = Kokoro(need(MODELS / 'kokoro-v1.0.onnx'), need(MODELS / 'voices-v1.0.bin'))
    return _engines['kokoro']


def piper(name):
    if name not in _engines:
        from piper import PiperVoice
        _engines[name] = PiperVoice.load(need(MODELS / f'{name}.onnx'))
    return _engines[name]


# The blog's own Nepali voice, rebuilt on this computer: Chatterbox-Nepali speaks the text in the voice of a short
# reference clip (voices/ne-f.wav, voices/ne-m.wav) cut from the blog's existing Nepali narration.
# Installed by setup-nepali-voice.sh. Without it, Nepali falls back to the plainer Piper voices.
CB = HERE / 'chatterbox-nepali'
REFS = HERE / 'voices'
# (expressiveness, variation, cfg_weight: lower = slower, more deliberate) per reading style
CLONE = {'essay': (0.4, 0.7, 0.5), 'story': (0.6, 0.8, 0.5), 'poem': (0.6, 0.8, 0.5)}


def clone_ready(voice):
    return (CB / 'src').exists() and (REFS / f'ne-{voice}.wav').exists() and not os.environ.get('NARRATE_PIPER')


def chatterbox():
    if 'cb' not in _engines:
        sys.path.insert(0, str(CB / 'src'))
        import torch
        from huggingface_hub import hf_hub_download
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        dev = 'cuda' if torch.cuda.is_available() else 'mps' if torch.backends.mps.is_available() and not os.environ.get('NARRATE_CPU') else 'cpu'
        try:
            model = ChatterboxMultilingualTTS.from_pretrained(dev)
        except Exception:
            dev = 'cpu'; model = ChatterboxMultilingualTTS.from_pretrained(dev)
        sd = torch.load(hf_hub_download('officialuser/chatterbox-nepali', 't3_nepali_epoch_20.pt'), map_location=dev)
        sd = sd.get('model_state_dict', sd.get('state_dict', sd)) if isinstance(sd, dict) else sd
        model.t3.load_state_dict({k.replace('patched_model.', '').replace('model.', ''): v for k, v in sd.items()}, strict=False)
        model.t3.to(dev).eval()
        _engines['cb'] = model
    return _engines['cb']


def say_clone(text, voice, kind):
    import torch
    m = chatterbox(); ex, temp, cfg = CLONE.get(kind, CLONE['essay'])
    with torch.inference_mode():
        wav = m.generate(text=text, language_id='ne', audio_prompt_path=str(REFS / f'ne-{voice}.wav'), exaggeration=ex, temperature=temp, cfg_weight=cfg)
    return wav.squeeze().detach().cpu().numpy().astype(np.float32), int(getattr(m, 'sr', 24000))


def resample(x, sr):
    if sr == SR or not len(x):
        return x.astype(np.float32)
    n = int(round(len(x) * SR / sr))
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


# English poems, letters and stories: Kokoro reads them flatly, so they use the original English Chatterbox, which
# speaks in the voice and manner of a short clip of the blog's own English narration (voices/en-f.wav, en-m.wav).
# English essays stay on Kokoro.
CLONE_EN = {'story': (0.6, 0.8, 0.5), 'poem': (0.7, 0.8, 0.5)}


def clone_en_ready(voice, kind):
    return kind in CLONE_EN and (CB / 'src').exists() and (REFS / f'en-{voice}.wav').exists() and not os.environ.get('NARRATE_KOKORO')


def chatterbox_en():
    if 'cb_en' not in _engines:
        sys.path.insert(0, str(CB / 'src'))
        import torch
        from chatterbox.tts import ChatterboxTTS
        dev = 'mps' if torch.backends.mps.is_available() and not os.environ.get('NARRATE_CPU') else 'cpu'
        _engines['cb_en'] = ChatterboxTTS.from_pretrained(dev)
    return _engines['cb_en']


def say_clone_en(text, voice, kind):
    import torch
    m = chatterbox_en(); ex, temp, cfg = CLONE_EN[kind]
    with torch.inference_mode():
        wav = m.generate(text, audio_prompt_path=str(REFS / f'en-{voice}.wav'), exaggeration=ex, temperature=temp, cfg_weight=cfg)
    return wav.squeeze().detach().cpu().numpy().astype(np.float32), int(getattr(m, 'sr', 24000))


def say(text, lang, voice, speed, kind='essay'):
    v = VOICES[lang][voice]
    with _lock:
        if lang == 'ne' and clone_ready(voice):
            a, sr = say_clone(text, voice, kind)
        elif lang == 'en' and clone_en_ready(voice, kind):
            a, sr = say_clone_en(text, voice, kind)
        elif v[0] == 'kokoro':
            a, sr = kokoro().create(text, voice=v[1], speed=speed, lang='en-us')
        else:
            from piper import SynthesisConfig
            cfg = SynthesisConfig(speaker_id=v[2], length_scale=1.0 / speed)
            ch = list(piper(v[1]).synthesize(text, syn_config=cfg))
            a, sr = (np.concatenate([c.audio_float_array for c in ch]), ch[0].sample_rate) if ch else (np.zeros(0), SR)
    a = resample(np.asarray(a, dtype=np.float32), sr)
    # trim the silence the models leave at both ends, so our own pauses decide the rhythm
    loud = np.where(np.abs(a) > 0.004)[0]
    return a[max(0, loud[0] - 600): loud[-1] + 1800] if len(loud) else a


def gap(sec):
    return np.zeros(int(SR * sec), dtype=np.float32)


def narrate(title, paras, lang, kind, voice, progress=lambda done, total: None):
    st = dict(STYLES[kind], **(NE_PAUSE.get(kind, {}) if lang == 'ne' else {}))
    speed = st['speed'][lang]
    units = [(INTRO[lang], 0.9)]  # (text, pause after); every narration opens with the Kafkaintherun line
    if title:
        units.append((title, st['title']))
    for p in paras:
        if kind == 'poem':
            lines = [l for l in p.split('\n') if l.strip()]
            if lang == 'ne':
                # Read a Nepali verse in one breath, the way a person does: line ends become commas, and a long verse
                # is cut only at a line end. Line by line the voice drops its pitch and stops after every line, which
                # sounded robotic (and one-word lines came out badly).
                lines = verse_chunks(lines)
            elif clone_en_ready(voice, kind):  # the English cloned voice too: a verse at a time
                lines = verse_chunks(lines, end='.')
            for i, l in enumerate(lines):
                units.append((l, st['para'] if i == len(lines) - 1 else st['line']))
        else:
            ps = pieces(p, 210 if lang == 'ne' else 380)
            for i, s in enumerate(ps):
                units.append((s, st['para'] if i == len(ps) - 1 else 0.28))
    out = [gap(0.4)]
    LOG.clear()
    for i, (t, pause) in enumerate(units):
        t = speakable(t, lang)
        if re.search(r'\w', t):
            a = say(t, lang, voice, speed, kind)
            if lang == 'ne' and clone_ready(voice):
                # The cloned voice samples at random and now and then mumbles, repeats or stops early.
                # Judge each line by seconds per letter and try again (up to twice) when it is far off.
                for _ in range(2):
                    if rate_ok(t, a):
                        break
                    b = say(t, lang, voice, speed, kind)
                    a = b if abs(rate(t, b) - 0.095) < abs(rate(t, a) - 0.095) else a
            LOG.append({'text': t, 'seconds': round(len(a) / SR, 2), 'per_letter': round(rate(t, a), 3), 'ok': rate_ok(t, a)})
            if lang == 'ne' and kind == 'essay':  # Nepali essays only: open small pauses between words (see cadence.py).
                # Never for poems or stories: most dips it can open are inside words (stop consonants), which made
                # the poem words hard to make out. Poems and stories get pauses only between units.
                import cadence
                a = cadence.breathe(cadence.squash(a, SR), SR, kind, seed=i)
            out += [a, gap(pause)]
        progress(i + 1, len(units))
    return np.concatenate(out)


def verse_chunks(lines, limit=200, end='।'):
    out, cur = [], ''
    for l in (x.strip() for x in lines):
        l = l if re.search(r'[,।?!॥.;:]$', l) else l.rstrip(' -—–') + ','
        if cur and len(cur) + len(l) + 1 > limit:
            out.append(cur); cur = l
        else:
            cur = (cur + ' ' + l).strip()
    if cur:
        out.append(cur)
    return [re.sub(r',$', end, c) for c in out]


LOG = []  # per line: text, seconds, seconds per letter (written next to the MP3 when NARRATE_LOG=1)


def rate(text, a):
    return len(a) / SR / max(1, len(re.sub(r'[\s,।?!.]', '', text)))


def rate_ok(text, a):
    n = len(re.sub(r'[\s,।?!.]', '', text))
    return 0.045 * n - 0.3 <= len(a) / SR <= 0.15 * n + 0.8


# ---------------------------------------------------------------- music and files
def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def soft_pad(seconds, seed=7):
    """A quiet, slow, warm pad (two gentle chords breathing in and out). Made here, so no licence to worry about."""
    n = int(SR * seconds)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    chords = [[146.83, 220.0, 293.66, 369.99], [130.81, 196.0, 261.63, 329.63], [164.81, 246.94, 293.66, 392.0], [110.0, 220.0, 261.63, 329.63]]
    bar, out = 9.0, np.zeros(n, dtype=np.float32)
    for k in range(int(seconds / bar) + 2):
        start = k * bar - 2.0
        env = np.clip((t - start) / 4.0, 0, 1) * np.clip((start + bar + 4.0 - t) / 4.0, 0, 1)
        if not env.any():
            continue
        env = np.sin(env * np.pi / 2) ** 2
        for f in chords[k % len(chords)]:
            d = rng.uniform(-0.4, 0.4)
            out += (env * (np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6)) + 0.35 * np.sin(2 * np.pi * (f * 2 - d) * t) + 0.5 * np.sin(2 * np.pi * (f / 2) * t))).astype(np.float32)
    out *= 1 + 0.08 * np.sin(2 * np.pi * 0.13 * t)
    return out / (np.abs(out).max() or 1)


def music_bed(seconds):
    files = sorted(p for p in MUSIC.glob('*') if p.suffix.lower() in ('.mp3', '.wav', '.m4a', '.flac', '.ogg')) if MUSIC.exists() else []
    if not files:
        return soft_pad(seconds)
    raw = subprocess.run([ffmpeg(), '-v', 'error', '-stream_loop', '-1', '-i', str(files[0]), '-t', str(seconds), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    a = np.frombuffer(raw, dtype=np.float32).copy()
    return a / (np.abs(a).max() or 1)


def with_music(voice, level):
    lead, tail = 2.5, 5.0
    total = len(voice) / SR + lead + tail
    bed = music_bed(total)[: int(total * SR)]
    bed = np.pad(bed, (0, int(total * SR) - len(bed)))
    fade = np.ones(len(bed), dtype=np.float32)
    fi, fo = int(SR * 2.0), int(SR * tail)
    fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
    mix = bed * fade * level
    start = int(lead * SR)
    mix[start:start + len(voice)] += voice
    return mix


def save_mp3(audio, path, music=False):
    path = Path(path); path.parent.mkdir(parents=True, exist_ok=True)
    peak = np.abs(audio).max() or 1
    pcm = (audio / max(peak, 1.0) * 32767).astype('<i2').tobytes()
    ch = ['-ac', '1', '-b:a', '64k'] if not music else ['-ac', '1', '-b:a', '96k']
    subprocess.run([ffmpeg(), '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), *ch, str(path)], input=pcm, check=True)
    return path


def make(title, paras, lang, kind, voice, out, music=None, progress=lambda d, t: None):
    a = narrate(title, paras, lang, kind, voice, progress)
    level = STYLES[kind]['music'] if music is None else (0.11 if music else 0)
    if level:
        a = with_music(a, level)
    save_mp3(a, out, bool(level))
    if os.environ.get('NARRATE_LOG'):
        Path(out).with_suffix('.lines.json').write_text(json.dumps(LOG, ensure_ascii=False, indent=1), 'utf8')
    return len(a) / SR


# ---------------------------------------------------------------- the page
PAGE = (HERE / 'page.html')
JOBS = {}


def run_job(job, data):
    try:
        text = data.get('text', '').strip()
        kind = data.get('kind') if data.get('kind') in STYLES else 'essay'
        title = clean(data.get('title', ''))
        if re.match(r'^(https?://\S+|/\d{4}/\d{2}/\S+\.html)$', text):
            post = load_post(text); title, paras, lang = post['title'], post['paras'], post['lang']
            kind = post['kind'] if data.get('kind') in (None, '', 'auto') else kind
            slug = post['slug']
        else:
            paras = text_paragraphs(text, kind); lang = data.get('lang') if data.get('lang') in VOICES else lang_of(title + text)
            slug = re.sub(r'[^a-z0-9]+', '-', (title or 'narration').lower()).strip('-')[:50] or 'narration-' + job['id'][:6]
        voices = ['f', 'm'] if data.get('voice') == 'both' else [data.get('voice') if data.get('voice') in ('f', 'm') else 'f']
        job.update(lang=lang, kind=kind)
        for n, v in enumerate(voices):
            name = f'{slug}-{v}.mp3'
            sec = make(title, paras, lang, kind, v, OUT / name, data.get('music'), lambda d, t: job.update(progress=(n + d / t) / len(voices)))
            job['files'].append({'name': name, 'voice': v, 'seconds': round(sec)})
        job['state'] = 'done'
    except SystemExit as e:
        job.update(state='error', error=str(e))
    except Exception as e:
        job.update(state='error', error=f'{type(e).__name__}: {e}')


def serve(port):
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    class H(BaseHTTPRequestHandler):
        def log_message(self, *a): pass

        def send(self, code, body, ctype='application/json'):
            body = body if isinstance(body, bytes) else body.encode('utf8')
            self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)

        def do_GET(self):
            p = self.path.split('?')[0]
            if p == '/':
                return self.send(200, PAGE.read_bytes(), 'text/html; charset=utf-8')
            if p.startswith('/job/'):
                j = JOBS.get(p[5:])
                return self.send(200, json.dumps(j)) if j else self.send(404, '{}')
            if p.startswith('/out/'):
                f = OUT / Path(urllib.request.unquote(p[5:])).name
                return self.send(200, f.read_bytes(), 'audio/mpeg') if f.exists() else self.send(404, '{}')
            self.send(404, '{}')

        def do_POST(self):
            if self.path != '/narrate' or self.headers.get('Origin', f'http://127.0.0.1:{port}') not in (f'http://127.0.0.1:{port}', f'http://localhost:{port}'):
                return self.send(404, '{}')
            data = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0)) or 0) or b'{}')
            job = {'id': uuid.uuid4().hex, 'state': 'working', 'progress': 0, 'files': []}
            JOBS[job['id']] = job
            threading.Thread(target=run_job, args=(job, data), daemon=True).start()
            self.send(200, json.dumps(job))

    srv = ThreadingHTTPServer(('127.0.0.1', port), H)
    url = f'http://127.0.0.1:{port}/'
    print(f'Narration page: {url}   (Ctrl+C to stop)')
    if not os.environ.get('NARRATE_NO_BROWSER'):
        import webbrowser; threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    srv.serve_forever()


# ---------------------------------------------------------------- command line
def bar(d, t):
    sys.stdout.write(f'\r  {int(100 * d / t):3d}%'); sys.stdout.flush()


def main():
    ap = argparse.ArgumentParser(description='Kafkaintherun local narration (no API).')
    sub = ap.add_subparsers(dest='cmd', required=True)
    p = sub.add_parser('post', help='narrate published posts'); p.add_argument('refs', nargs='+')
    t = sub.add_parser('text', help='narrate a text file'); t.add_argument('file'); t.add_argument('--title', default='')
    for s in (p, t):
        s.add_argument('--kind', choices=['auto', *STYLES], default='auto'); s.add_argument('--voice', choices=['both', 'f', 'm'], default='both')
        s.add_argument('--music', choices=['auto', 'on', 'off'], default='auto'); s.add_argument('--lang', choices=['auto', 'en', 'ne'], default='auto'); s.add_argument('--out', default=str(OUT))
    s = sub.add_parser('serve', help='open the narration page'); s.add_argument('--port', type=int, default=8765)
    a = ap.parse_args()
    if a.cmd == 'serve':
        return serve(a.port)
    jobs = []
    if a.cmd == 'post':
        jobs = [load_post(r) for r in a.refs]
    else:
        text = Path(a.file).read_text('utf8'); kind = 'essay' if a.kind == 'auto' else a.kind
        jobs = [{'slug': Path(a.file).stem, 'title': a.title, 'kind': kind, 'lang': lang_of(text), 'paras': text_paragraphs(text, kind)}]
    music = None if a.music == 'auto' else a.music == 'on'
    for j in jobs:
        kind = j['kind'] if a.kind == 'auto' else a.kind
        lang = j['lang'] if a.lang == 'auto' else a.lang
        print(f"{j['slug']}: {lang}, {kind}, {sum(map(len, j['paras']))} characters")
        for v in (['f', 'm'] if a.voice == 'both' else [a.voice]):
            t0 = time.time(); out = Path(a.out) / f"{j['slug']}-{v}.mp3"
            sec = make(j['title'], j['paras'], lang, kind, v, out, music, bar)
            print(f"\r  {out}  ({int(sec // 60)}:{int(sec % 60):02d}, made in {int(time.time() - t0)} s)")


if __name__ == '__main__':
    main()
