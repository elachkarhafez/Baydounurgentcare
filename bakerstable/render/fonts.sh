#!/bin/bash
# Fetch the card fonts (Google Fonts, open licences) into render/fonts for og.html. Usage: bash render/fonts.sh
set -e
F="$(cd "$(dirname "$0")" && pwd)/fonts"; mkdir -p "$F"
get() {
  local css u
  css=$(curl -s "https://fonts.googleapis.com/css2?family=$1&display=swap")
  u=$(echo "$css" | grep -o 'url([^)]*)' | head -1 | sed 's/url(//;s/)//')
  curl -s -o "$F/$2" "$u"; echo "$2 $(stat -c %s "$F/$2")"
}
get "EB+Garamond:wght@500" ebgaramond-500.ttf
get "EB+Garamond:ital@1" ebgaramond-italic.ttf
get "Advent+Pro:wght@600" adventpro-600.ttf
