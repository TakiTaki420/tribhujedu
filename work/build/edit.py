import json, subprocess, sys
SRC='/home/user/tribhujedu/work/src/'
r=json.load(open(SRC+'tx.json'))
words=[w for s in r['segments'] for w in s['words']]
FIX={(131.02):'Statistics',(67.56):'Code.',(84.20):'hours',(85.06):'',(197.60):'',(197.96):'',(198.92):'4:37',
     (51.0):None}
for w in words:
    k=round(w['start'],2)
    if k in FIX and FIX[k] is not None: w['word']=' '+FIX[k]
words=[w for w in words if w['word'].strip()]
DUR=246.46
# ---- kept intervals (tighten pauses) ----
iv=[]
for w in words:
    s,e=w['start']-0.12,w['end']+0.18
    if iv and s-iv[-1][1]<0.35: iv[-1][1]=max(iv[-1][1],e)
    else: iv.append([max(0,s),min(DUR,e)])
iv=[x for x in iv if x[1]-x[0]>0.25]
# zoom: alternate on cuts after long-ish chunks
zooms=[];z=1.0
for i,(a,b) in enumerate(iv):
    if i>0 and iv[i-1][1]-iv[i-1][0]>1.2: z=1.0 if z>1 else 1.14
    zooms.append(z)
HOOK=(87.2,88.85); CARD=2.6; END=5.0
hookdur=HOOK[1]-HOOK[0]
base=hookdur+CARD
def remap(t):
    acc=base
    for a,b in iv:
        if t<a: return acc
        if t<=b: return acc+(t-a)
        acc+=b-a
    return acc
mainend=remap(DUR+1)
total=mainend+END
def ts(t):
    t=max(0,t);h=int(t//3600);m=int(t%3600//60);s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
ORANGE='&H3D77D9&'  # BGR of #D9773D
Y='&H00E5FF&'
ass=["""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter ExtraBold,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,1,6,3,2,80,80,90,1
Style: Note,Inter,40,&H00FFFFFF,&H00FFFFFF,&H003D77D9,&H003D77D9,-1,0,0,0,100,100,0,0,3,14,0,7,60,60,60,1
Style: Clock,JetBrains Mono ExtraBold,46,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,3,10,0,9,50,50,50,1
Style: Count,Inter ExtraBold,38,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,-1,0,0,0,100,100,0,0,3,12,0,9,50,50,130,1
Style: Big,Inter ExtraBold,150,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,-1,0,0,0,100,100,2,0,1,0,0,5,80,80,0,1
Style: Sub,Inter,52,&H00C8C8C8,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,1,0,1,0,0,5,80,80,0,1
Style: Chap,Inter ExtraBold,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&HB0000000,-1,0,0,0,100,100,1,0,3,22,0,7,60,60,60,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"""]
def ev(st,a,b,txt,layer=0): ass.append(f"Dialogue: {layer},{ts(a)},{ts(b)},{st},,0,0,0,,{txt}")
esc=lambda s:s.replace('{','(').replace('}',')')
# captions: groups of <=4 words, highlight current
def captions(wl,off_fn):
    groups=[];g=[]
    for w in wl:
        g.append(w)
        if len(g)>=4 or w['word'].strip()[-1:] in '.,?!': groups.append(g);g=[]
    if g: groups.append(g)
    for gi,g in enumerate(groups):
        nxt=off_fn(groups[gi+1][0]['start']) if gi+1<len(groups) else 1e9
        for i,w in enumerate(g):
            a=off_fn(w['start']); b=off_fn(g[i+1]['start']) if i+1<len(g) else min(off_fn(w['end'])+0.15,nxt)
            if b<=a: continue
            parts=[]
            for j,x in enumerate(g):
                t=esc(x['word'].strip().upper())
                parts.append(("{\\c"+Y+"\\fscx108\\fscy108}"+t+"{\\c&HFFFFFF&\\fscx100\\fscy100}") if j==i else t)
            ev('Cap',a,b,' '.join(parts),2)
# hook captions (remapped onto hook timeline)
hw=[w for w in words if HOOK[0]-0.05<=w['start']<HOOK[1]]
captions(hw,lambda t:max(0,t-HOOK[0]))
captions(words,remap)
# title card
ev('Big',hookdur,base,"{\\fad(150,250)}4 AM RANT",5)
ev('Sub',hookdur,base,"{\\fad(150,250)\\pos(960,650)}edited by Claude  —  with full creative freedom",5)
# live clock anchored: orig 182.4s == 4:07:00
for sec in range(0,int(DUR)+1):
    real=4*3600+7*60+(sec-182.4); h=int(real//3600); m=int(real%3600//60); s=int(real%60)
    a,b=remap(sec),remap(sec+1)
    if b>a: ev('Clock',a,b,f"{{\\c&H4444FF&}}●{{\\c&HFFFFFF&}} {h}:{m:02d}:{s:02d} AM",1)
# bad decisions counter
bd=[(128.7,1),(191.6,2),(224.6,3)]
for i,(t,n) in enumerate(bd):
    a=remap(t); b=remap(bd[i+1][0]) if i+1<len(bd) else mainend
    ev('Count',a,a+0.6,f"{{\\t(0,300,\\fscx125\\fscy125\\c&H4444FF&)\\t(300,600,\\fscx100\\fscy100\\c&HFFFFFF&)}}BAD DECISIONS TONIGHT: {n}",3)
    ev('Count',a+0.6,b,f"BAD DECISIONS TONIGHT: {n}",3)
# chapters
chaps=[(0.0,"01  /  THE 4 AM SITUATION"),(24.3,"02  /  EVERYTHING I'M DOING"),(81.8,"03  /  CRYING FOR NO REASON"),(102.8,"04  /  LIFE IS ACTUALLY GOOD"),(123.9,"05  /  BAD DECISIONS"),(182.4,"06  /  THE NO-SLEEP PLAN"),(228.2,"07  /  THE ROBLOX AD")]
for t,txt in chaps:
    a=remap(t)+0.1; ev('Chap',a,a+2.6,"{\\fad(200,300)\\fscx90\\fscy90\\t(0,250,\\fscx100\\fscy100)}"+txt,4)
# editor's notes
notes=[(62.3,4.0,"EDITOR'S NOTE:  hi. I'm the editor."),
 (67.6,3.6,"EDITOR'S NOTE:  challenge accepted."),
 (75.5,4.0,"EDITOR'S NOTE:  I edited it anyway."),
 (89.4,5.5,"EDITOR'S NOTE:  not weird at all. 4 AM feelings are real.\\Nbe kind to yourself. drink some water."),
 (115.6,3.5,"EDITOR'S NOTE:  I did not pay him to say this."),
 (122.4,3.0,"EDITOR'S NOTE:  ...only top five?"),
 (147.8,5.0,"EDITOR'S NOTE:  t-tests & z-scores.\\Nyou've got ~10 hours. you can do this."),
 (161.4,4.0,"EDITOR'S NOTE:  a 10-HOUR grammar session?? respect."),
 (194.8,4.0,"SLEEP SCHEDULE:  not found"),
 (230.3,3.0,"EDITOR'S NOTE:  I'd like to see these ads."),
]
for t,d,txt in notes:
    a=remap(t); ev('Note',a,a+d,"{\\fad(120,200)\\fscx85\\fscy85\\t(0,180,\\fscx100\\fscy100)}"+txt,6)
# end card
ev('Big',mainend,total,"{\\fad(300,400)\\fs92\\pos(960,400)}EDITOR'S VERDICT",5)
ev('Sub',mainend+0.5,total,"{\\fad(300,400)\\pos(960,560)}1. drink water     2. study the z-scores     3. ace the midterm\\N4. THEN sleep",5)
ev('Sub',mainend+1.2,total,"{\\fad(300,400)\\pos(960,800)\\c"+ORANGE+"}edited by Claude",5)
open('/home/user/tribhujedu/work/build/subs.ass','w').write('\n'.join(ass)+'\n')
# ---- ffmpeg filtergraph ----
f=[];n=0;vl=[];al=[]
grade="eq=contrast=1.06:saturation=1.12:gamma=0.98,colorbalance=rs=0.03:bs=-0.03,vignette=PI/5"
def seg(a,b,z,extra=''):
    global n
    cw=f"trunc(iw/{z}/2)*2";ch=f"trunc(ih/{z}/2)*2"
    f.append(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,crop={cw}:{ch}:(iw-{cw})/2:(ih-{ch})*0.45,scale=1920:1080,setsar=1,fps=30{extra}[v{n}]")
    f.append(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={max(0,b-a-0.03):.3f}:d=0.03[a{n}]")
    vl.append(f"[v{n}][a{n}]");n+=1
seg(HOOK[0],HOOK[1],1.3,',hue=s=0.2')
f.append(f"color=c=0x111111:s=1920x1080:r=30:d={CARD}[v{n}]");f.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{CARD}[a{n}]");vl.append(f"[v{n}][a{n}]");n+=1
for (a,b),z in zip(iv,zooms): seg(a,b,z)
f.append(f"color=c=0x111111:s=1920x1080:r=30:d={END}[v{n}]");f.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{END}[a{n}]");vl.append(f"[v{n}][a{n}]");n+=1
f.append(''.join(vl)+f"concat=n={n}:v=1:a=1[cv][ca]")
f.append(f"[cv]{grade},ass=/home/user/tribhujedu/work/build/subs.ass[ov]")
f.append("[ca]aformat=channel_layouts=stereo:sample_rates=48000,highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=10:release=200,loudnorm=I=-14:TP=-1.5:LRA=9[oa]")
open('/home/user/tribhujedu/work/build/graph.txt','w').write(';\n'.join(f))
print(len(iv),'cuts; main',round(mainend-base,1),'s of',DUR,'; total',round(total,1))
