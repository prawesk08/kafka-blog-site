#!/bin/bash
# One-time: installs the blog's own Nepali voice on this computer (about 5 GB, 10-20 minutes).
# It takes a 14-second clip of the female and the male voice from the Nepali narration already on kafka.blog
# and teaches the local model (Chatterbox-Nepali) to read in those voices. No API, no key.
set -e
cd "$(dirname "$0")"
[ -x .venv/bin/python ] || ./setup.sh
[ -d chatterbox-nepali ] || git clone -q --depth 1 https://github.com/45Harry/chatterbox-nepali.git
.venv/bin/pip install -q torch torchaudio
.venv/bin/pip install -q --no-deps s3tokenizer conformer resemble-perth
.venv/bin/pip install -q transformers omegaconf diffusers safetensors librosa huggingface_hub pykakasi einops pyloudnorm onnx 'setuptools<80'
# chatterbox/__init__.py reads its own version, so register the clone as a package (deps are installed above)
.venv/bin/pip install -q --no-deps -e ./chatterbox-nepali
.venv/bin/python patch-chatterbox.py   # very short lines (one word) crashed the repetition check
FF=$(.venv/bin/python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())")
mkdir -p voices
# Reference clips: a steady stretch of an existing Nepali narration. Replace voices/ne-f.wav or ne-m.wav with any
# clean 10-15 second clip to change the voice.
SRC=${NEPALI_REF:-https://audio.kafka.blog/ne/roman-britannia-bhag-4-lamo-bidai}
for v in f m; do
  [ -s voices/ne-$v.wav ] && continue
  curl -L --fail -s -o voices/src-$v.mp3 "$SRC-$v.mp3"
  "$FF" -v error -y -ss 40 -t 14 -i voices/src-$v.mp3 -ac 1 -ar 24000 -af "loudnorm=I=-16:TP=-1.5:LRA=11" voices/ne-$v.wav
  rm voices/src-$v.mp3
done
# English reciting voice (poems, letters, stories): clips of the blog's own English poem narration.
# Replace voices/en-f.wav or en-m.wav with any clean 10-15 second clip to change the voice.
ESRC=${ENGLISH_REF:-https://audio.kafka.blog/en/echoes-of-faded-love}
for v in f m; do
  [ -s voices/en-$v.wav ] && continue
  [ $v = f ] && AT=25 || AT=115
  curl -L --fail -s -o voices/src-$v.mp3 "$ESRC-$v.mp3" || continue
  "$FF" -v error -y -ss $AT -t 12 -i voices/src-$v.mp3 -ac 1 -ar 24000 -af "loudnorm=I=-16:TP=-1.5:LRA=11" voices/en-$v.wav
  rm voices/src-$v.mp3
done
echo "Downloading the voice model and trying one sentence..."
.venv/bin/python - <<'PY'
import narrate as n, time
t = time.time()
a, sr = n.say_clone('नमस्ते, यो काफ्का इन द रनको नेपाली आवाज हो।', 'f', 'essay')
print(f'Nepali voice ready: {len(a)/sr:.1f} s of speech in {time.time()-t:.0f} s')
PY
