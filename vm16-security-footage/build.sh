#!/bin/sh
# Rebuild Void Mart 16 "Security Footage" from the voice takes and effects in this folder.
set -e
cd "$(dirname "$0")"
PY=.venv/bin/python
python3 ../channel/tools/script_to_lines.py ../channel/scripts/VM16_security_footage.md .   # the script is the source of the lines
python3 tools/voice_eleven.py          # only missing takes
python3 tools/asr_eleven.py
$PY tools/timeline.py
python3 tools/sfx_eleven.py            # only missing effects
$PY tools/score.py
node tools/render.cjs events
$PY tools/mix.py
node tools/render.cjs video 4
sh tools/mux.sh out/video.mp4 out/mix.wav out/vm16-security-footage.mp4
$PY tools/srt.py
$PY tools/check.py --mp4 out/vm16-security-footage.mp4      # margins, loudness, linear loudnorm, blackdetect, speech-to-text, contact sheet
cp out/vm16-security-footage.mp4 vm16-security-footage.mp4    # the tracked file only after every check passed
