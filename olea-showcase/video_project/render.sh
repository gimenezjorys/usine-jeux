#!/usr/bin/env bash
# Rend final_video.mp4 : bande-son, puis capture image par image envoyée directement à ffmpeg.
# Prérequis : Node 18+, Python 3 avec numpy et scipy, ffmpeg, et Playwright avec Chromium.
set -euo pipefail
cd "$(dirname "$0")"
ROOT="$(cd .. && pwd)"
PORT=${PORT:-8766}
if ! curl -s -o /dev/null "http://localhost:$PORT/website/index.html"; then
  (cd "$ROOT" && python3 -m http.server $PORT >/dev/null 2>&1 &)
  sleep 1
fi
python3 audio/build_audio.py
node capture.js --fps 60 --sub 2 --dsf 2 --pipe "$ROOT/final_video.mp4" --audio audio/soundtrack.wav --port $PORT
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of compact "$ROOT/final_video.mp4"
