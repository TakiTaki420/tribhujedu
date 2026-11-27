import sys, subprocess, numpy as np, mediapipe as mp, cv2
from mediapipe.tasks.python import vision, BaseOptions
src, out = sys.argv[1], sys.argv[2]
ss = sys.argv[3] if len(sys.argv)>3 else None; dur = sys.argv[4] if len(sys.argv)>4 else None
W,H=1920,1080
bg=cv2.cvtColor(cv2.imread('/home/user/tribhujedu/work/bg/bg.png'),cv2.COLOR_BGR2RGB).astype(np.float32)
seg=vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path='/home/user/tribhujedu/work/models/selfie_multiclass_256x256.tflite'),
    running_mode=vision.RunningMode.VIDEO, output_confidence_masks=True))
pre=['ffmpeg','-v','error']+(['-ss',ss] if ss else [])+['-i',src]+(['-t',dur] if dur else [])
dec=subprocess.Popen(pre+['-map','0:v:0','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc_cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-']
enc_cmd+=(['-ss',ss] if ss else [])+['-i',src]+(['-t',dur] if dur else [])
enc_cmd+=['-map','0:v','-map','1:a:0','-shortest','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','pcm_s16le',out]
enc=subprocess.Popen(enc_cmd,stdin=subprocess.PIPE)
prev=None;i=0
while True:
    buf=dec.stdout.read(W*H*3)
    if len(buf)<W*H*3: break
    fr=np.frombuffer(buf,np.uint8).reshape(H,W,3)
    small=np.ascontiguousarray(cv2.resize(fr,(512,288),interpolation=cv2.INTER_AREA))
    res=seg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=small),int(i*1000/30))
    m=1.0-res.confidence_masks[0].numpy_view()
    m=cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)
    # guided-ish refinement: smooth + tighten
    m=np.clip((m-0.35)/0.4,0,1)
    m=cv2.GaussianBlur(m,(0,0),3.0)
    if prev is not None: m=0.6*m+0.4*prev
    prev=m
    a=m[...,None]
    f=fr.astype(np.float32)
    # light wrap: bleed a touch of bg onto subject edges
    edge=(a*(1-a))*4
    comp=f*a+bg*(1-a)
    comp=comp*(1-0.25*edge)+bg*0.25*edge
    enc.stdin.write(np.clip(comp,0,255).astype(np.uint8).tobytes()); i+=1
    if i%300==0: print(i,flush=True,file=sys.stderr)
enc.stdin.close(); enc.wait(); print('frames',i)
