#!/bin/zsh
# setup.sh <work folder> [--3d]   make a thumbnail work folder: the kit, fonts, logos and your GitHub calendar.
# --3d also installs three.js and NASA's Moon map, for rendered scenes like kit/house.html.
set -e
HERE=${0:A:h}; W=${1:?usage: setup.sh <work folder> [--3d]}
mkdir -p $W/faces $W/shots $W/out $W/dl/fonts $W/dl/logos $W/dl/nasa
cp $HERE/kit/cards.html $HERE/kit/kit.js $HERE/kit/render.sh $HERE/kit/house.html $W/
[[ -e $W/thumbs.js ]] || cp $HERE/kit/thumbs.example.js $W/thumbs.js
get() { [[ -s $2 ]] || curl -fsSL -m 90 -o $2 $1 || echo "could not fetch $1"; }
# Open-licence fonts from Google Fonts (SIL OFL)
get "https://raw.githubusercontent.com/google/fonts/main/ofl/anekbangla/AnekBangla%5Bwdth%2Cwght%5D.ttf" $W/dl/fonts/AnekBangla.ttf
get "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf" $W/dl/fonts/JetBrainsMono.ttf
# Product marks from Simple Icons. They are trademarks: use them only to point at the product a video is about.
for n in claude github; do get "https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/$n.svg" $W/dl/logos/$n.svg; done
# Your own contribution calendar, for the GitHub graph
if command -v gh >/dev/null; then
  gh api graphql -f query='query { viewer { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionLevel } } } } } }' \
    --jq '.data.viewer.contributionsCollection.contributionCalendar | {total: .totalContributions, weeks: [.weeks[] | [.contributionDays[] | (.contributionLevel | if .=="NONE" then 0 elif .=="FIRST_QUARTILE" then 1 elif .=="SECOND_QUARTILE" then 2 elif .=="THIRD_QUARTILE" then 3 else 4 end)]]}' \
    > $W/dl/contrib.json || echo "no GitHub calendar: graph() will be empty"
fi
if [[ $2 == --3d ]]; then
  get "https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_poles_1k.jpg" $W/dl/nasa/moon.jpg   # NASA, public domain
  (cd $W && { [[ -e package.json ]] || npm init -y >/dev/null; } && npm install three --silent)
fi
echo "Ready: $W   (edit thumbs.js, then ./render.sh)"
