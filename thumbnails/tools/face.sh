#!/bin/zsh
# face.sh <video> <seconds> <out.png>   one frame of the reaction clip -> a clean cut-out, and its line for thumbs.js
# Needs ffmpeg and ImageMagick. The cut-out uses macOS Vision, so this runs on a Mac only.
set -e
HERE=${0:A:h}; T=$(mktemp -d)
ffmpeg -v error -y -ss $2 -i "$1" -frames:v 1 $T/frame.png
swift $HERE/cutout.swift $T/frame.png $T/cut.png 1920 >/dev/null
# trim to the person, lift the contrast a little, and pull the edge in so no light fringe from the wall is left
magick $T/cut.png -trim +repage -unsharp 0x1.5+0.6+0.02 -modulate 104,112 -sigmoidal-contrast 2x50% -channel A -morphology Erode Disk:1.6 -blur 0x0.7 +channel "$3"
echo "me: ['$3', $(swift $HERE/facepos.swift "$3" | sed 's/ /, /')]"
