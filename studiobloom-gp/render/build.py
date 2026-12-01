"""Studio Bloom build.
Logo source: render/srcimg/google-listing-sign-photo.png, a screenshot of the
Google Maps listing photo (Sean T Hunt, Sep 2023) of the wall sign in Suite 101.
The sb monogram + sprig were cropped, upscaled 5x, bilateral-filtered,
background-normalised, thresholded (mono_mask.png), split at x=950 into the
letters and the sprig, and traced with potrace (-t 8 -a 1.1 -O 0.4 --flat)
into letters.d / sprig.d. This script inlines them into index.html and
writes favicon.svg.
"""
import pathlib
R = pathlib.Path(__file__).parent
L = (R / 'letters.d').read_text().strip()
Sp = (R / 'sprig.d').read_text().strip()
html = (R / 'src.html').read_text().replace('%%LETTERS%%', L).replace('%%SPRIG%%', Sp)
(R.parent / 'index.html').write_text(html)
fav = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -80 1380 1480"><rect x="-20" y="-80" width="1380" height="1480" rx="300" fill="#F3F0EB"/><g transform="translate(0,1375) scale(.1,-.1)" fill="#1F2228"><path d="{L}"/><path d="{Sp}"/></g></svg>'''
(R.parent / 'favicon.svg').write_text(fav)
print('built')
og = (R / 'og_src.html').read_text().replace('%%LETTERS%%', L).replace('%%SPRIG%%', Sp)
(R / 'og.html').write_text(og)
