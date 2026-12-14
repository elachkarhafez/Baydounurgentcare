"""Prepares media/ from the research downloads. Menu photos: their Slice menu at buffspizzadearborn.com (slice-menu-assets).
Posts: @buffspizza public post embeds (lunch specials DR2U*, menu boards DWxHk2-jbBQ). Run: /usr/bin/python3 -I prep_images.py <scratch>"""
import sys, os
from PIL import Image
S = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(HERE, '..', 'media')
ids = ['_veggie','_meat','_chcalz','cheese','pepsuicide','bbqchicken','margarita','shakah','gardenranch','hawaiian','supreme','bennyblanco','whitephilly','buffalochicken','cbr',
 'fries','onionrings','cheesebread','garlicknots','garlicsticks','mozzsticks','poppers','macbites','chips',
 'ranch','ranchpint','othersauce','marinara','bluecheese','sweetbbq','buffalohot','jalapenos','bananapeppers','hothoney','hothoneybottle',
 'bonein','boneless','tenders','steakcalz','turkeycalz','specialtycalz',
 'buffssteak','philly','titan','stinger','chphilly','chfinger','turkeysub','italian','veggiesub','grilledch',
 'milkcake','cookie','brownie','water','soda','glassbottle','gatorade']
for k, name in enumerate(ids, 1):
    src = os.path.join(S, 'slice', 's%02d.jpg' % k)
    if not os.path.exists(src): continue
    im = Image.open(src).convert('RGB')
    real = {'_veggie': 'veggie', '_meat': 'meatlovers', '_chcalz': 'chickencalz'}.get(name, name)
    t = im.copy(); t.thumbnail((240, 240)); t.save(os.path.join(M, 'menu', real + '.webp'), quality=78)
    if real in ('bbqchicken','pepsuicide','chickencalz','bonein','boneless','buffssteak','garlicknots','supreme','cheese','meatlovers','veggie','philly','mozzsticks','italian','hawaiian','buffalochicken'):
        b = im.copy(); b.thumbnail((900, 900)); b.save(os.path.join(M, 'menu', real + '-lg.webp'), quality=80)
for code in ['DR2Uns7jfj3','DR2UloYDXPv','DR2UkNsDYeo','DR2UVB_jdcZ']:
    f = [x for x in os.listdir(os.path.join(S,'brief','img')) if code in x][0]
    im = Image.open(os.path.join(S,'brief','img',f)).convert('RGB'); im.thumbnail((720, 960)); im.save(os.path.join(M,'posts',code+'.webp'), quality=80)
for k, f in enumerate(['post-02-DWxHk2-jbBQ.jpg','post-02-DWxHk2-jbBQ-2.jpg','post-02-DWxHk2-jbBQ-3.jpg'], 1):
    im = Image.open(os.path.join(S,'brief','img',f)).convert('RGB'); im.save(os.path.join(M,'posts','board%d.webp'%k), quality=86)
print('ok')
