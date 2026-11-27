from PIL import Image, ImageDraw, ImageFilter
import random, math
random.seed(7)
W,H=1920,1080
img=Image.new('RGB',(W,H))
d=ImageDraw.Draw(img)
# warm wall gradient
for y in range(H):
    t=y/H
    c=(int(196-40*t),int(160-38*t),int(122-34*t))
    d.line([(0,y),(W,y)],fill=c)
# wainscot / desk area at bottom
d.rectangle([0,860,W,H],fill=(92,62,40))
d.rectangle([0,850,W,866],fill=(120,84,56))
# window on left with evening blue light
d.rectangle([110,150,560,700],fill=(70,58,48))
for i,(x0,y0,x1,y1) in enumerate([(130,170,330,420),(340,170,540,420),(130,430,330,680),(340,430,540,680)]):
    for y in range(y0,y1):
        t=(y-170)/510
        d.line([(x0,y),(x1,y)],fill=(int(48+40*t),int(62+30*t),int(110-10*t)))
# curtain
d.rectangle([60,120,170,780],fill=(150,96,70)); d.rectangle([500,120,610,780],fill=(150,96,70))
# bookshelf on right
sx0,sx1=1180,1840
d.rectangle([sx0,110,sx1,850],fill=(78,50,32))
shelves=[130,300,470,640,810]
pal=[(168,58,50),(54,92,120),(196,150,70),(70,110,80),(220,200,170),(120,70,110),(60,60,70),(200,110,60),(150,140,120)]
for si in range(4):
    top,bot=shelves[si]+18,shelves[si+1]
    d.rectangle([sx0+18,top,sx1-18,bot],fill=(52,33,22))
    x=sx0+26
    while x<sx1-40:
        if random.random()<0.08: x+=random.randint(30,70); continue
        w=random.randint(18,38); h=random.randint(int((bot-top)*0.62),bot-top-6)
        col=random.choice(pal)
        if random.random()<0.12:  # leaning/stacked
            d.rectangle([x,bot-22,x+random.randint(90,130),bot],fill=col); x+=135; continue
        d.rectangle([x,bot-h,x+w,bot],fill=col)
        d.line([(x+3,bot-h+12),(x+w-3,bot-h+12)],fill=tuple(min(255,v+40) for v in col),width=3)
        x+=w+random.randint(1,4)
    d.rectangle([sx0,bot,sx1,bot+18],fill=(98,66,42))
# plant (left of shelf)
d.rectangle([960,700,1080,850],fill=(170,110,80))
for _ in range(70):
    a=random.uniform(-2.6,-0.5); L=random.randint(90,260)
    x0,y0=1020,705
    x1,y1=x0+math.cos(a)*L,y0+math.sin(a)*L
    d.line([(x0,y0),(x1,y1)],fill=(40,80+random.randint(0,40),45),width=random.randint(10,22))
# floor lamp glow (between window and center)
d.rectangle([742,330,750,850],fill=(40,32,26))
d.polygon([(690,250),(800,250),(830,340),(660,340)],fill=(250,214,160))
img=img.filter(ImageFilter.GaussianBlur(16))
# warm light pools and bokeh
glow=Image.new('RGB',(W,H),(0,0,0)); g=ImageDraw.Draw(glow)
g.ellipse([450,40,1050,640],fill=(150,100,40))
g.ellipse([1300,0,1900,300],fill=(60,40,15))
glow=glow.filter(ImageFilter.GaussianBlur(160))
from PIL import ImageChops
img=ImageChops.add(img,glow)
bok=Image.new('RGB',(W,H),(0,0,0)); b=ImageDraw.Draw(bok)
for _ in range(26):
    x=random.choice([random.randint(560,1000),random.randint(1150,1900)]); y=random.randint(60,520); r=random.randint(14,38)
    k=random.randint(25,60); b.ellipse([x-r,y-r,x+r,y+r],fill=(k+30,int(k*0.8)+10,int(k*0.4)))
bok=bok.filter(ImageFilter.GaussianBlur(5))
img=ImageChops.add(img,bok)
# vignette
vig=Image.new('L',(W,H),0); v=ImageDraw.Draw(vig); v.ellipse([-300,-250,W+300,H+250],fill=255)
vig=vig.filter(ImageFilter.GaussianBlur(220))
img=Image.composite(img,Image.new('RGB',(W,H),(30,20,14)),vig)
import sys; img.save(sys.argv[1] if len(sys.argv)>1 else 'cozy_bg.png')
