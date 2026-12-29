#!/bin/sh
# Makes the trailer from nothing: sh tools/trailer/make.sh <work folder>. Takes about an hour on 4 cores; needs Playwright, ffmpeg, numpy and the JetBrains Mono font.
# shots.js + plates.js film the real game; film.js + kit.js draw the film over it; sound.py makes the music; page/ is the page that plays it.
set -e; cd "$(dirname "$0")/../.."; W=$1; P=$W/plates; mkdir -p "$P" "$W/f" "$W/page"; export FPS=60
for s in fly dive build storm spray plant fall blast map0 map1 map2 map3 run creative crew raw revive; do node tools/trailer/plates.js $s "$P"; done
W=900 H=1080 node tools/trailer/plates.js skins "$P"; W=900 H=1080 node tools/trailer/plates.js wire "$P"; W=900 H=1080 node tools/trailer/plates.js styles "$P"
W=900 H=900 node tools/trailer/plates.js picks "$P"; W=1200 H=700 node tools/trailer/plates.js guns "$P"
# "Version 3.6" is the oldest commit with the game in it, filmed with the same shot (it has no Recoil and no App.draw).
O=$W/old; mkdir -p "$O"; git archive b38c2cd | tar x -C "$O"; cp -r tools/trailer "$O/tools/"
sed -i 's/Recoil\.side/0/;s/Recoil\.up/0/;s/App\.draw(dt)/View.frame(dt,Fast.w,Fast.h)/' "$O/tools/trailer/shots.js"
node "$O/tools/trailer/plates.js" spray "$W/o"; for f in "$W"/o/spray-*; do mv "$f" "$P/old-${f##*spray-}"; done
for r in "0 34" "34 68" "68 102" "102 135.5"; do node tools/trailer/render.js "$P" "$W/f" $r & done; wait
python3 tools/trailer/sound.py "$W/sound.wav"
IN="-framerate 60 -i $W/f/f%05d.jpg -i $W/sound.wav -pix_fmt yuv420p -c:v libx264 -movflags +faststart -c:a aac"
ffmpeg -y $IN -preset slow -crf 17 -b:a 256k "$W/claudenite-master.mp4"
for n in 1 2; do ffmpeg -y $IN -preset medium -b:v 1650k -maxrate 6000k -bufsize 9000k -pass $n -passlogfile "$W/pass" -b:a 128k "$W/page/claudenite.mp4"; done
ffmpeg -y -ss 24 -i "$W/claudenite-master.mp4" -frames:v 1 -q:v 3 "$W/page/poster.jpg"
# The copy the game plays (js/trailer.js): 720p, so phones load it quickly.
ffmpeg -y -i "$W/claudenite-master.mp4" -vf scale=1280:720,fps=30 -c:v libx264 -preset medium -crf 25 -maxrate 2500k -bufsize 5000k -pix_fmt yuv420p -profile:v main -c:a aac -b:a 112k -movflags +faststart video/trailer.mp4
ffmpeg -y -ss 24 -i "$W/claudenite-master.mp4" -frames:v 1 -vf scale=960:540 -q:v 5 img/trailer.jpg
cp tools/trailer/page/index.html "$W/page/"; cp font/display2.woff "$W/page/big.woff"; cp font/text2.woff "$W/page/txt.woff"
