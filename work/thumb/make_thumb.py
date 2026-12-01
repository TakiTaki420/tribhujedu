import sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance, ImageChops
cut_path, bg_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
W,H=1280,720
F='/usr/share/fonts/opentype/inter/'
black=lambda s:ImageFont.truetype(F+'InterDisplay-Black.otf',s)
bold=lambda s:ImageFont.truetype(F+'Inter-ExtraBold.otf',s)
mono=ImageFont.truetype('/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-ExtraBold.ttf',34)
# background: cozy room, darker + cooler on the left for text
bg=Image.open(bg_path).convert('RGB').resize((W,H),Image.LANCZOS)
bg=ImageEnhance.Brightness(bg).enhance(0.95)
shade=Image.linear_gradient('L').rotate(90,expand=True).resize((W,H))   # 255 left -> 0 right
shade=shade.point(lambda v:int(min(255,max(0,(v-60)*1.25))*0.8))
night=Image.new('RGB',(W,H),(10,12,28))
bg=Image.composite(night,bg,shade)
canvas=bg.convert('RGBA')
# person: crop to content, scale, anchor bottom-right
p=Image.open(cut_path).convert('RGBA'); p=p.crop(p.getbbox())
scale=880/p.width; p=p.resize((int(p.width*scale),int(p.height*scale)),Image.LANCZOS)
p=ImageEnhance.Contrast(p).enhance(1.08); p=ImageEnhance.Color(p).enhance(1.1)
px,py=W-p.width+120,H-p.height
a=p.getchannel('A')
# glow + white outline
full=Image.new('L',(W,H),0); full.paste(a.crop((max(0,-px),max(0,-py),a.width,a.height)),(max(0,px),max(0,py)))
def layer(alpha,color,grow,blur):
    m=full.filter(ImageFilter.MaxFilter(grow)) if grow>1 else full
    if blur: m=m.filter(ImageFilter.GaussianBlur(blur))
    l=Image.new('RGBA',(W,H),color); l.putalpha(m); return l
canvas.alpha_composite(layer(a,(255,170,70,255),41,28))
canvas.alpha_composite(layer(a,(255,255,255,255),13,0))
canvas.alpha_composite(p,(px,py))
d=ImageDraw.Draw(canvas)
def txt(xy,s,font,fill,stroke=0,sc=(0,0,0)):
    x,y=xy
    sh=Image.new('RGBA',canvas.size,(0,0,0,0)); ImageDraw.Draw(sh).text((x+6,y+8),s,font=font,fill=(0,0,0,190),stroke_width=stroke,stroke_fill=(0,0,0,190))
    canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(canvas).text((x,y),s,font=font,fill=fill,stroke_width=stroke,stroke_fill=sc)
# clock badge
d.rounded_rectangle([44,44,312,104],radius=12,fill=(0,0,0,200))
d.ellipse([64,64,84,84],fill=(255,59,48))
d.text((98,53),"4:07 AM",font=mono,fill='white')
txt((38,108),"4 AM",black(232),(255,214,10),stroke=6)
txt((44,352),"RANT",black(150),(255,255,255),stroke=5)
# orange pill
pill="I LET CLAUDE EDIT THIS"
f=bold(40); tw=d.textlength(pill,font=f)
x0,y0=48,548
sh=Image.new('RGBA',canvas.size,(0,0,0,0)); ImageDraw.Draw(sh).rounded_rectangle([x0+5,y0+8,x0+tw+56,y0+86],radius=18,fill=(0,0,0,170))
canvas.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)))
d=ImageDraw.Draw(canvas)
d.rounded_rectangle([x0,y0,x0+tw+50,y0+78],radius=18,fill=(217,119,61))
d.text((x0+25,y0+14),pill,font=f,fill='white')
canvas.convert('RGB').save(out,quality=95)
print('saved',out)
