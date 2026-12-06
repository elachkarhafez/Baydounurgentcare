"""solidswirl.py <swirl-only parts.json>: after trace.py, swap the swirl's path for the one traced from srcimg/logo-swirl-only.png
(the same brush stroke with the paint carried through under the S and A that overlap it), so the swirl is one solid shape
wherever it is shown without the letters. Coordinates are the same source pixels as the main trace."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
main = json.load(open(os.path.join(HERE, 'parts.json'))); solo = json.load(open(sys.argv[1]))
big = max(solo['parts'], key=lambda p: p['area'])
for p in main['parts']:
    if p['id'] == 'swirl':
        p['d'], p['bbox'], p['area'] = big['d'], big['bbox'], big['area']
json.dump(main, open(os.path.join(HERE, 'parts.json'), 'w'))
print('swirl replaced, area', big['area'], 'bbox', big['bbox'])
