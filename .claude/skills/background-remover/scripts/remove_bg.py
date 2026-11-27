#!/usr/bin/env python3
"""Replace, blur, recolor or remove the background behind a person in a video or image.

Uses MediaPipe's selfie_multiclass_256x256 person-segmentation model (CPU).

Examples:
  remove_bg.py in.mp4 out.mp4 --bg room.jpg        # put the person in front of an image
  remove_bg.py in.mp4 out.mp4 --blur 25            # portrait-mode blur of the real background
  remove_bg.py in.mp4 out.mp4 --color "#1e1e1e"    # solid colour (green screen: #00ff00)
  remove_bg.py in.jpg out.png --transparent        # image cut-out with alpha
  remove_bg.py in.mp4 out.mp4 --bg room.jpg --start 55 --duration 8   # quick test on a clip
"""
import argparse, json, os, subprocess, sys, urllib.request
import numpy as np

MODEL_URL = ("https://storage.googleapis.com/mediapipe-models/image_segmenter/"
             "selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite")
MODEL_PATH = os.path.expanduser("~/.cache/background-remover/selfie_multiclass_256x256.tflite")
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def ensure_model():
    if not os.path.exists(MODEL_PATH):
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        print("downloading segmentation model...", file=sys.stderr)
        urllib.request.urlretrieve(MODEL_URL, MODEL_PATH)
    return MODEL_PATH


def probe(src):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate:stream_side_data=rotation",
                          "-of", "json", src], capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    w, h = s["width"], s["height"]
    rot = 0
    for sd in s.get("side_data_list", []):
        rot = int(sd.get("rotation", 0) or 0)
    if abs(rot) in (90, 270):  # ffmpeg auto-rotates on decode
        w, h = h, w
    num, den = s["r_frame_rate"].split("/")
    return w, h, float(num) / float(den)


def has_audio(src):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                          "stream=index", "-of", "csv=p=0", src], capture_output=True, text=True).stdout
    return bool(out.strip())


def hex_rgb(s):
    s = s.lstrip("#")
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


class Matter:
    def __init__(self, video, smooth):
        import mediapipe as mp
        from mediapipe.tasks.python import vision, BaseOptions
        self.mp = mp
        mode = vision.RunningMode.VIDEO if video else vision.RunningMode.IMAGE
        self.seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
            base_options=BaseOptions(model_asset_path=ensure_model()),
            running_mode=mode, output_confidence_masks=True))
        self.video, self.smooth, self.prev = video, smooth, None

    def alpha(self, frame, ts_ms=0):
        import cv2
        h, w = frame.shape[:2]
        sw = 512; sh = max(2, int(round(h * sw / w / 2)) * 2)
        small = np.ascontiguousarray(cv2.resize(frame, (sw, sh), interpolation=cv2.INTER_AREA))
        img = self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=small)
        res = self.seg.segment_for_video(img, ts_ms) if self.video else self.seg.segment(img)
        m = 1.0 - res.confidence_masks[0].numpy_view()          # 1 - P(background)
        m = cv2.resize(m, (w, h), interpolation=cv2.INTER_LINEAR)
        m = np.clip((m - 0.35) / 0.4, 0, 1)                     # tighten edges
        m = cv2.GaussianBlur(m, (0, 0), max(1.0, w / 640))      # feather
        if self.video and self.prev is not None:                # temporal smoothing vs flicker
            m = (1 - self.smooth) * m + self.smooth * self.prev
        self.prev = m
        return m


def build_background(args, w, h):
    import cv2
    if args.bg:
        bg = cv2.cvtColor(cv2.imread(args.bg), cv2.COLOR_BGR2RGB)
        # cover-fit then centre-crop to frame size
        s = max(w / bg.shape[1], h / bg.shape[0])
        bg = cv2.resize(bg, (int(np.ceil(bg.shape[1] * s)), int(np.ceil(bg.shape[0] * s))),
                        interpolation=cv2.INTER_AREA)
        y0, x0 = (bg.shape[0] - h) // 2, (bg.shape[1] - w) // 2
        bg = bg[y0:y0 + h, x0:x0 + w]
        if args.bg_blur:
            bg = cv2.GaussianBlur(bg, (0, 0), args.bg_blur)
        return bg.astype(np.float32)
    if args.color:
        return np.full((h, w, 3), hex_rgb(args.color), np.float32)
    return None  # --blur: built per frame


def composite(frame, a, bg, args):
    import cv2
    f = frame.astype(np.float32)
    if bg is None:  # blur the real background
        bg = cv2.GaussianBlur(frame, (0, 0), args.blur).astype(np.float32)
    a3 = a[..., None]
    out = f * a3 + bg * (1 - a3)
    if args.light_wrap > 0:
        edge = (a3 * (1 - a3)) * 4
        out = out * (1 - args.light_wrap * edge) + bg * args.light_wrap * edge
    return np.clip(out, 0, 255).astype(np.uint8)


def do_image(args):
    import cv2
    frame = cv2.cvtColor(cv2.imread(args.input), cv2.COLOR_BGR2RGB)
    h, w = frame.shape[:2]
    a = Matter(video=False, smooth=0).alpha(frame)
    if args.transparent:
        rgba = np.dstack([frame, (a * 255).astype(np.uint8)])
        cv2.imwrite(args.output, cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))
    else:
        out = composite(frame, a, build_background(args, w, h), args)
        cv2.imwrite(args.output, cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
    print("wrote", args.output)


def do_video(args):
    w, h, fps = probe(args.input)
    cut = (["-ss", str(args.start)] if args.start else []) + []
    dur = ["-t", str(args.duration)] if args.duration else []
    dec = subprocess.Popen(["ffmpeg", "-v", "error"] + cut + ["-i", args.input] + dur +
                           ["-map", "0:v:0", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE)
    enc = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{w}x{h}", "-r", f"{fps}", "-i", "-"]
    audio = has_audio(args.input)
    if audio:
        enc += cut + ["-i", args.input] + dur + ["-map", "0:v", "-map", "1:a:0", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    enc += ["-c:v", "libx264", "-preset", args.preset, "-crf", str(args.crf),
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", args.output]
    encp = subprocess.Popen(enc, stdin=subprocess.PIPE)
    matter = Matter(video=True, smooth=args.smooth)
    bg = build_background(args, w, h)
    n, size = 0, w * h * 3
    while True:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break
        frame = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
        a = matter.alpha(frame, int(n * 1000 / fps))
        encp.stdin.write(composite(frame, a, bg, args).tobytes())
        n += 1
        if n % 300 == 0:
            print(f"{n} frames", file=sys.stderr, flush=True)
    encp.stdin.close(); encp.wait(); dec.wait()
    print(f"wrote {args.output} ({n} frames)")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("input"); p.add_argument("output")
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--bg", help="background image to place behind the person")
    g.add_argument("--blur", type=float, help="blur the original background (sigma, e.g. 25)")
    g.add_argument("--color", help="solid background colour, e.g. '#00ff00'")
    g.add_argument("--transparent", action="store_true", help="images only: PNG with alpha")
    p.add_argument("--bg-blur", type=float, default=0, help="extra blur applied to --bg image")
    p.add_argument("--light-wrap", type=float, default=0.25, help="edge colour blend 0-1 (default 0.25)")
    p.add_argument("--smooth", type=float, default=0.4, help="temporal mask smoothing 0-0.9 (default 0.4)")
    p.add_argument("--start", type=float, help="video: start time in seconds")
    p.add_argument("--duration", type=float, help="video: seconds to process")
    p.add_argument("--crf", type=int, default=20); p.add_argument("--preset", default="medium")
    args = p.parse_args()
    is_img = os.path.splitext(args.input)[1].lower() in IMAGE_EXT
    if args.transparent and not is_img:
        p.error("--transparent is only supported for images")
    (do_image if is_img else do_video)(args)
    os._exit(0)  # skip MediaPipe's noisy teardown


if __name__ == "__main__":
    main()
