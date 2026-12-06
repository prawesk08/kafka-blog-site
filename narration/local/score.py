"""Objective checks for a narration, since the program cannot listen:
  - error rate: Whisper large-v3 transcribes the audio; character error rate against the text that was read
  - pace: seconds of audio per letter of text
  - tone: pitch movement (semitone spread of the voice, and how much pitch moves within a phrase)
Needs: pip install -r requirements-check.txt (Apple Silicon). Reliable for English; too noisy to trust for Nepali.
Usage: score.py LANG REFTEXT.txt AUDIO [AUDIO...]"""
import re, sys, json, subprocess, numpy as np, imageio_ffmpeg

MODEL = 'mlx-community/whisper-large-v3-mlx'


def load(path, sr=16000):
    raw = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def norm(t, lang):
    t = t.lower()
    if lang == 'ne':
        t = t.replace('ं', 'ँ')  # anusvara/candrabindu are written both ways in Nepali
        return re.sub(r'[^ऀ-ॣॱ-ॿ]', '', t)  # Devanagari letters and signs only (no danda, digits, spaces)
    return re.sub(r'[^a-z]', '', t)


def cer(ref, hyp):
    from rapidfuzz.distance import Levenshtein
    return Levenshtein.distance(ref, hyp) / max(1, len(ref))


def transcribe(path, lang):
    import mlx_whisper
    r = mlx_whisper.transcribe(load(path, 16000), path_or_hf_repo=MODEL, language=lang, condition_on_previous_text=False, temperature=0.0)
    return r['text']


def tone(path):
    import librosa
    y = load(path, 16000)
    f0, v, _ = librosa.pyin(y, fmin=70, fmax=450, sr=16000, frame_length=1024, hop_length=160)
    st = 12 * np.log2(f0[v] / np.nanmedian(f0[v]))
    # movement inside phrases: std of pitch within each voiced run of at least 0.3 s
    runs, cur = [], []
    for ok, f in zip(v, f0):
        if ok:
            cur.append(f)
        elif cur:
            if len(cur) >= 30: runs.append(np.std(12 * np.log2(np.array(cur) / np.median(cur))))
            cur = []
    return {'pitch_hz': round(float(np.nanmedian(f0[v]))), 'pitch_spread_st': round(float(np.percentile(st, 95) - np.percentile(st, 5)), 1),
            'pitch_move_in_phrase_st': round(float(np.median(runs)) if runs else 0, 2)}


if __name__ == '__main__':
    lang, reffile, files = sys.argv[1], sys.argv[2], sys.argv[3:]
    ref = open(reffile, encoding='utf8').read()
    for f in files:
        hyp = transcribe(f, lang)
        y = load(f)
        r = {'file': f, 'cer': round(cer(norm(ref, lang), norm(hyp, lang)), 3), 'seconds': round(len(y) / 16000, 1),
             's_per_letter': round(len(y) / 16000 / max(1, len(norm(ref, lang))), 3), **tone(f)}
        print(json.dumps(r, ensure_ascii=False), flush=True)
        open(f + '.transcript.txt', 'w', encoding='utf8').write(hyp)
