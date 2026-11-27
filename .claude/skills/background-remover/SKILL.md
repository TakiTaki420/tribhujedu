---
name: background-remover
description: Remove, replace, blur or recolor the background behind a person in a video or image (talking-head videos, webcam footage, selfies, portraits). Use when the user asks to change/remove/replace/blur the background, add a virtual background, make a green screen, or cut a person out of a photo.
---

# Background remover

Person segmentation with MediaPipe's `selfie_multiclass_256x256` model, composited with ffmpeg. Runs on CPU (about 4 fps for 1080p on 4 cores, so a 4-minute video takes about 30 minutes; run long jobs in the background).

## One-time setup

```bash
pip install mediapipe opencv-python-headless numpy
apt-get install -y libegl1 libgles2      # MediaPipe needs libEGL even on CPU
```

ffmpeg/ffprobe must be installed. On first run the script downloads the model (16 MB) from
`storage.googleapis.com` to `~/.cache/background-remover/`. If that host is blocked by the
cloud environment's network policy, ask to allow `storage.googleapis.com`.

## Usage

Script: `.claude/skills/background-remover/scripts/remove_bg.py` (run from the repo root).

| Goal | Command |
|---|---|
| Replace with an image | `python3 <script> in.mp4 out.mp4 --bg room.jpg` |
| Replace + soften the image (portrait look) | `... --bg room.jpg --bg-blur 12` |
| Blur the real background | `... --blur 25` |
| Solid color / green screen | `... --color "#00ff00"` |
| Cut-out PNG with transparency (images only) | `python3 <script> in.jpg out.png --transparent` |
| Quick test on a few seconds | add `--start 55 --duration 8` |

Other options: `--smooth 0.4` (temporal anti-flicker, higher means steadier but laggier edges),
`--light-wrap 0.25` (blends background color into the edges so the subject looks lit by the
scene), `--crf`, `--preset`. Audio is kept. Phone rotation metadata is handled.

No background image? Generate a warm, blurred home-office one:
`python3 .claude/skills/background-remover/scripts/make_cozy_bg.py cozy_bg.png` (1920x1080).

## Workflow

1. Always run a short test first (`--start/--duration`), grab 2–3 frames with
   `ffmpeg -ss T -i out.mp4 -frames:v 1 f.jpg`, and look at them. Check the hair and hand edges.
2. Then run the full video in the background and deliver it.
3. If the video will also be edited (cuts, captions), replace the background on the **source**
   first, then edit, so the overlays aren't matted.

## Limits to tell the user

- Built for people. Objects they hold may be partially cut out.
- Fast hand motion (motion blur) can look semi-transparent for a few frames.
- Bring-your-own background images look most natural when they match the camera angle and lighting.
