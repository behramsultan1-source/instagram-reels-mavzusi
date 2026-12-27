#!/bin/bash
# Renders all 912 frames (3 workers), makes the soundtrack and encodes the final video.
set -e; cd "$(dirname "$0")"; rm -rf f
python3 audio.py
pids=(); for w in 0 1 2; do node render.js r $w 3 1 $((8200+w)) & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
ffmpeg -v error -y -framerate 24 -i f/%04d.jpg -i audio.wav -vf "noise=alls=5:allf=t,format=yuv420p" -c:v libx264 -preset medium -crf 18 -maxrate 14M -bufsize 20M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart heat_uz_elektr_qozon_3d.mp4
