#!/bin/bash
# One-time setup: makes a private Python folder here and downloads the voices (about 500 MB).
set -e
cd "$(dirname "$0")"
PY=$(command -v python3.12 || command -v python3.13 || command -v python3.11 || command -v python3 || true)
[ -z "$PY" ] && { echo "Python 3 is not installed. Install it from https://www.python.org/downloads/ and run this again."; exit 1; }
"$PY" -m venv .venv
.venv/bin/pip install --upgrade pip -q
.venv/bin/pip install -r requirements.txt -q
mkdir -p models out music
get() { [ -s "models/$2" ] || { echo "Downloading $2"; curl -L --fail --progress-bar -o "models/$2.part" "$1" && mv "models/$2.part" "models/$2"; }; }
K=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
P=https://huggingface.co/rhasspy/piper-voices/resolve/main/ne/ne_NP
get $K/kokoro-v1.0.onnx kokoro-v1.0.onnx
get $K/voices-v1.0.bin voices-v1.0.bin
for v in google chitwan; do
  get "$P/$v/medium/ne_NP-$v-medium.onnx" "ne_NP-$v-medium.onnx"
  get "$P/$v/medium/ne_NP-$v-medium.onnx.json" "ne_NP-$v-medium.onnx.json"
done
echo "Ready. Double-click start.command (or run ./start.command) to open the narration page."
