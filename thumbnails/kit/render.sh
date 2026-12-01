#!/bin/zsh
# render.sh [names...]     render thumbs.js entries (all of them by default) to out/<name>.png and .jpg, 1280x720
# render.sh --plate house  render a 3D scene page (house.html) to out/house@2x.png with a transparent sky
cd ${0:A:h}; mkdir -p out
CH=(~/.mockingbird/bin/chrome-headless-shell-*/chrome-headless-shell-*/chrome-headless-shell(N))
CH=${CH[-1]:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
[[ -x $CH ]] || { echo "No headless Chrome found: install mockingbird or Google Chrome"; exit 1; }
shot() {   # url, output png, virtual-time budget in ms
  "$CH" --headless --hide-scrollbars --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --force-device-scale-factor=2 \
    --default-background-color=00000000 --virtual-time-budget=$3 --enable-logging=stderr --v=0 --window-size=1280,720 --screenshot=$2 "http://localhost:8732/$1" 2>${2%.png}.log
  grep -E "CONSOLE.*(rror|Uncaught)" ${2%.png}.log | head -3
}
python3 -m http.server 8732 >/dev/null 2>&1 & S=$!; trap "kill $S" EXIT; sleep 1
if [[ $1 == --plate ]]; then shot $2.html out/$2@2x.png 20000; exit; fi
K=($@); (( $#K )) || K=($(grep -oE "^  [A-Za-z0-9_]+: \{" thumbs.js | tr -d ' :{'))
for k in $K; do
  shot "cards.html?k=$k" out/$k@2x.png 8000
  sips -z 720 1280 out/$k@2x.png --out out/$k.png >/dev/null
  sips -s format jpeg -s formatOptions 92 out/$k.png --out out/$k.jpg >/dev/null && echo "out/$k.jpg"
done
