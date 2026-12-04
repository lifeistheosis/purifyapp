# The depth of a history picture, for the Plus look of the Step by step
# journey (2.0, the website first; docs/plans/v2.0/history-journey.md, "the
# Plus look"): as the reader scrolls through a step, its picture moves as a
# scene, the near parts a little more than the far ones. This writes, beside
# each picture in public/history/media, a small grey picture of its depth
# (bright is near): fall-of-constantinople-bellini.v1.jpg gets
# fall-of-constantinople-bellini.v1.depth.webp. The website alone serves them:
# the apps' export sets the whole folder aside (scripts/native-build.mjs).
#
# The depth is Depth Anything V2, small (Apache-2.0; Yang et al., 2024), the
# ONNX export at huggingface.co/onnx-community/depth-anything-v2-small, run once
# here on the CPU. Nothing in a picture is changed or redrawn: the map only
# says how near each part of it is.
#
# Run (onnxruntime, numpy and Pillow):
#   python scripts/history/depth_maps.py <model.onnx> <picture.jpg>...

import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter

# The model sees the picture at about this many pixels on its short side (a
# multiple of its 14-pixel patches), and the map is kept this wide on its long
# side: the stage moves a picture by a few pixels, and a soft map tears nothing.
SEES = 518
KEEPS = 384
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def depth(session, path):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    k = SEES / min(w, h)
    sw, sh = max(14, round(w * k / 14) * 14), max(14, round(h * k / 14) * 14)
    x = (np.asarray(img.resize((sw, sh), Image.BICUBIC), np.float32) / 255 - MEAN) / STD
    x = x.transpose(2, 0, 1)[None]
    name = session.get_inputs()[0].name
    d = session.run(None, {name: x})[0].reshape(sh, sw)
    lo, hi = np.percentile(d, 2), np.percentile(d, 98)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1)
    k = KEEPS / max(w, h)
    out = Image.fromarray((d * 255 + 0.5).astype(np.uint8)).resize((max(1, round(w * k)), max(1, round(h * k))), Image.BICUBIC)
    return out.filter(ImageFilter.GaussianBlur(1.2))


def main():
    model, pictures = sys.argv[1], sys.argv[2:]
    session = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    for path in pictures:
        out = os.path.splitext(path)[0] + ".depth.webp"
        depth(session, path).save(out, "WEBP", quality=90, method=6)
        print(f"{os.path.basename(out)}: {os.path.getsize(out)} bytes")


if __name__ == "__main__":
    main()
