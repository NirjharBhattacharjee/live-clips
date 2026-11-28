#!/bin/sh
# List pauses in a recording as "S <start>" / "E <end>" lines (seconds).
# usage: silences.sh <video-or-audio> [offset_seconds] > silences.txt
# Where music fills the pauses, run this on the Demucs vocals.wav instead
# and pass the segment's start time as the offset.
set -eu
ffmpeg -hide_banner -nostats -i "$1" -vn -af silencedetect=noise=-35dB:d=0.35 -f null - 2>&1 |
  awk -v off="${2:-0}" '/silence_start/ {printf "S %.3f\n", $NF + off}
                        /silence_end/   {sub(/ \|.*/, ""); printf "E %.3f\n", $NF + off}'
