#!/bin/bash
# Double-click to open the narration page. First run does the setup.
cd "$(dirname "$0")"
[ -x .venv/bin/python ] && [ -s models/kokoro-v1.0.onnx ] || ./setup.sh || exit 1
exec .venv/bin/python narrate.py serve
