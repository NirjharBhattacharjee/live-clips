#!/bin/sh
# Pull stream music down under the voice: Demucs splits voice from music,
# the music comes back about 24 dB lower, and the result is set to -14 LUFS.
# usage: demucs_mix.sh in.mp4 out.mp4 [music_volume]
# One-time setup:
#   python3.12 -m venv ~/.local/share/demucs-venv
#   ~/.local/share/demucs-venv/bin/pip install demucs soundfile
set -eu
PY="${DEMUCS_PYTHON:-$HOME/.local/share/demucs-venv/bin/python}"
DEV="${DEMUCS_DEVICE:-$([ "$(uname)" = Darwin ] && echo mps || echo cpu)}"
VOL="${3:-0.063}"
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
ffmpeg -v error -y -i "$1" -vn -ac 2 -ar 44100 "$T/a.wav"
"$PY" -m demucs --two-stems=vocals -n htdemucs -d "$DEV" -o "$T" "$T/a.wav"
ffmpeg -v error -y -i "$1" -i "$T/htdemucs/a/vocals.wav" -i "$T/htdemucs/a/no_vocals.wav" -filter_complex \
  "[2:a]volume=$VOL[m];[1:a][m]amix=inputs=2:duration=first:normalize=0,highpass=f=80,loudnorm=I=-14:TP=-1.5,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest "$2"
