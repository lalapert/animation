#!/bin/sh
# Rebuild STILL RECORDING tape 16 "Mirror Store" from the voice takes and effects in this folder.
set -e
cd "$(dirname "$0")"
PY=.venv/bin/python
python3 tools/voice_eleven.py          # only missing takes
python3 tools/asr_eleven.py
$PY tools/timeline.py
python3 tools/sfx_eleven.py            # only missing effects
$PY tools/score.py
node tools/render.cjs events
$PY tools/mix.py
node tools/render.cjs video 4
sh tools/mux.sh out/video.mp4 out/mix.wav sr16-mirror-store.mp4      # stops unless loudnorm runs in linear mode
$PY tools/srt.py
$PY tools/prof.py out/mix.wav
$PY tools/listencheck.py out/mix.wav --skip 24.2:26.0 32.7:34.0
