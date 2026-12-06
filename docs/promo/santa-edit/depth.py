"""Depth maps for the backgrounds, so the camera can move through them in depth.

  python depth.py            writes depth_<name>.png beside the pictures in .promo/santa-edit/

Depth Anything V2 Small (Apache 2.0), as ONNX, run locally on the CPU with onnxruntime; the model file
is fetched once from Hugging Face (onnx-community/depth-anything-v2-small, onnx/model.onnx) and held to
its checksum. Each picture is run at 518 px on its short side (a multiple of 14), and its depth is brought
back to the picture's size, guided by the picture so edges stay sharp. Out: 16-bit PNG, 0 far, 65535 near.
"""
import hashlib, os, sys, urllib.request
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
ROOT = os.environ.get("SANTA_WORK") or os.path.join(REPO, ".promo", "santa-edit")
MODEL_URL = "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx"
MODEL_SHA = "afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c"
PICTURES = ["pg_fedorov.jpg", "pg_yalutorovsk.jpg", "pg_rostov.jpg", "kustodiev_1918.jpg",
            # the figures, for their light and their turn in depth
            "nast_1881.jpg", "wikiart_868807.jpg", "wikiart_868823.jpg", "wikiart_868812.jpg", "sanok_owczary.jpg",
            "rusmuseum_14c.jpg", "zaraysk_1513.jpg", "kholmogorets_1685.jpg", "oslo_zaraysk.jpg"]
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def model_path():
    path = os.path.join(ROOT, "models", "depth_anything_v2_small.onnx")
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = urllib.request.urlopen(urllib.request.Request(MODEL_URL, headers={"User-Agent": "Mozilla/5.0"}),
                                      timeout=600).read()
        open(path, "wb").write(data)
    if hashlib.sha256(open(path, "rb").read()).hexdigest() != MODEL_SHA:
        sys.exit("refused: the depth model is not the file this edit was made with")
    return path


def guided(I, p, r, eps):
    """He's guided filter: p smoothed, its edges taken from the guide I (both float, one channel)."""
    mean = lambda x: cv2.boxFilter(x, -1, (r, r))  # noqa: E731
    mI, mp = mean(I), mean(p)
    a = (mean(I * p) - mI * mp) / (mean(I * I) - mI * mI + eps)
    b = mp - a * mI
    return mean(a) * I + mean(b)


def depth_of(sess, rgb):
    h, w = rgb.shape[:2]
    s = 518 / min(h, w)
    nh, nw = int(round(h * s / 14)) * 14, int(round(w * s / 14)) * 14
    x = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255
    x = ((x - MEAN) / STD).transpose(2, 0, 1)[None]
    d = sess.run(None, {"pixel_values": x})[0][0]
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    d = cv2.resize(d.astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    d = guided(g, d, 25, 1e-3)
    return np.clip(d, 0, 1)


def main():
    import onnxruntime as ort
    sess = ort.InferenceSession(model_path(), providers=["CPUExecutionProvider"])
    for pic in PICTURES:
        rgb = cv2.cvtColor(cv2.imread(os.path.join(ROOT, "src", pic)), cv2.COLOR_BGR2RGB)
        d = depth_of(sess, rgb)
        name = os.path.splitext(pic)[0]
        cv2.imwrite(os.path.join(ROOT, f"depth_{name}.png"), (d * 65535).astype(np.uint16))
        print("depth", name, rgb.shape[:2], "near share %.2f" % float((d > 0.6).mean()))


if __name__ == "__main__":
    main()
