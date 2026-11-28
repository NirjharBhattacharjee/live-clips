#!/bin/sh
# Turn a rendered 16:9 clip (screen with a webcam in one corner) into a
# 1080x1920 short: the full screen on top, the webcam below, both over a
# blurred, darkened copy of the screen. Nothing on the screen is cropped.
# usage: stack_short.sh in.mp4 out.mp4 [cam_crop]
# cam_crop is the webcam's box as ffmpeg crop w:h:x:y. The default fits a
# webcam in the bottom-right corner; grab a frame and adjust for your layout.
set -eu
CAM="${3:-iw*0.29:ih*0.285:iw*0.705:ih*0.715}"
ffmpeg -v error -y -i "$1" -filter_complex "
[0:v]split=3[a][b][c];
[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:2,eq=brightness=-0.25[bg];
[b]scale=1080:608[scr];
[c]crop=$CAM,scale=1080:-2[cam];
[bg][scr]overlay=0:290[t];
[t][cam]overlay=0:918,format=yuv420p[v]" \
  -map "[v]" -map 0:a -c:v libx264 -crf 18 -preset medium -c:a copy "$2"
