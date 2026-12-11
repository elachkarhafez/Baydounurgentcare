#!/bin/sh
# inline the traced logo symbols into posts.html
cd "$(dirname "$0")"
python3 -c "
s=open('posts.src.html').read(); d=open('logo-defs.svg').read()
open('posts.html','w').write(s.replace('<!--LOGO-->', d))"
