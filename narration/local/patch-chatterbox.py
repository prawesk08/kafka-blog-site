# Small fixes to the cloned chatterbox-nepali, applied by setup-nepali-voice.sh (safe to run twice).
import re
from pathlib import Path
f = Path(__file__).resolve().parent / 'chatterbox-nepali/src/chatterbox/models/t3/inference/alignment_stream_analyzer.py'
s = f.read_text()
old = 'alignment_repetition = self.complete and (A[self.completed_at:, :-7]'
new = 'alignment_repetition = self.complete and A.shape[1] > 7 and (A[self.completed_at:, :-7]'
if old in s:
    f.write_text(s.replace(old, new)); print('patched', f.name)

# A stray out-of-vocabulary speech token crashed the vocoder; upstream Chatterbox drops them (tokens >= 6561).
f = Path(__file__).resolve().parent / 'chatterbox-nepali/src/chatterbox/mtl_tts.py'
s = f.read_text()
if 'speech_tokens[speech_tokens < 6561]' not in s:
    t = re.sub(r'^([ \t]*)speech_tokens = drop_invalid_tokens\(speech_tokens\)\n',
               lambda m: m.group(0) + m.group(1) + 'speech_tokens = speech_tokens[speech_tokens < 6561]\n', s, flags=re.M)
    if t != s:
        f.write_text(t); print('patched', f.name)
