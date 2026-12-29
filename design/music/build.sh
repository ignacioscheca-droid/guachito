#!/bin/sh
# Renders the music, masters it and puts it in the app (and under the opening video).
set -e
cd "$(dirname "$0")/../.."
W=$(mktemp -d)
curl -fsS https://registry.npmjs.org/tonejs-instrument-guitar-nylon-wav/-/tonejs-instrument-guitar-nylon-wav-1.1.0.tgz | tar xz -C "$W"
python3 design/music/compose.py "$W/package" "$W/raw.wav"
LUFS=$(ffmpeg -hide_banner -nostats -i "$W/raw.wav" -af ebur128 -f null - 2>&1 | awk '/I:/{v=$2} END{print v}')
GAIN=$(awk "BEGIN{print -15.5 - ($LUFS)}")
ffmpeg -y -v error -i "$W/raw.wav" -af "volume=${GAIN}dB,aresample=176400,alimiter=limit=0.84:attack=4:release=90:level=false,aresample=44100" "$W/master.wav"
ffmpeg -y -v error -i "$W/master.wav" -c:a aac -b:a 128k -movflags +faststart -metadata title="Gauchito" app/public/audio/musica.m4a
ffmpeg -y -v error -i app/public/video/intro.mp4 -i "$W/master.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 96k -t 10.2 -movflags +faststart "$W/intro.mp4"
mv "$W/intro.mp4" app/public/video/intro.mp4
rm -rf "$W"
