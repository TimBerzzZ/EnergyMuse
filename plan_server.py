"""Serve the phone preview and compute a 2D point from CubiCasa vectors."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
import argparse
import io
import json
import os
import sys
from importlib import import_module

import cv2
import numpy as np
import torch
from PIL import Image, ImageOps, UnidentifiedImageError

SITE = Path(__file__).resolve().parent
BUNDLED_CUBICASA = SITE / "vendor" / "CubiCasa5k"
LEGACY_CUBICASA = SITE.parent / "referCode" / "CubiCasa5k"
CUBICASA_DIR = Path(os.environ.get(
    "CUBICASA_DIR", BUNDLED_CUBICASA if BUNDLED_CUBICASA.is_dir() else LEGACY_CUBICASA
))
CUBICASA_WEIGHTS = Path(os.environ.get("CUBICASA_WEIGHTS", CUBICASA_DIR / "model_best_val_loss_var.pkl"))
CUBICASA_SIZE = 512
model = None
model_lock = Lock()
MAX_UPLOAD = 16 * 1024 * 1024
torch.set_num_threads(4)


def largest_rectangle(mask):
    """Find the largest all-interior rectangle parallel to the image axes."""
    heights = np.zeros(mask.shape[1], dtype=int)
    best = (0, None)
    for row, pixels in enumerate(mask):
        heights = np.where(pixels, heights + 1, 0)
        stack = []
        for col, height in enumerate([*heights, 0]):
            left = col
            while stack and stack[-1][1] > height:
                left, previous = stack.pop()
                area = int(previous * (col - left))
                if area > best[0]:
                    best = (area, (left, row + 1 - previous, col, row + 1))
            if height and (not stack or stack[-1][1] < height):
                stack.append((left, height))
    return best[1]


def prepare_plan(raw):
    # Preserve the original image orientation and map model pixels back through the letterbox.
    with Image.open(io.BytesIO(raw)) as source:
        if source.width * source.height > 20_000_000:
            raise ValueError("图片不能超过2000万像素")
        rgba = ImageOps.exif_transpose(source).convert("RGBA")
        original = Image.new("RGBA", rgba.size, "white")
        original.alpha_composite(rgba)
    ratio = CUBICASA_SIZE / max(original.size)
    width, height = (max(1, round(size * ratio)) for size in original.size)
    left = (CUBICASA_SIZE - width) // 2
    top = (CUBICASA_SIZE - height) // 2
    canvas = Image.new("RGB", (CUBICASA_SIZE, CUBICASA_SIZE), "white")
    canvas.paste(original.convert("RGB").resize((width, height), Image.Resampling.LANCZOS), (left, top))
    return canvas, (left, top, width, height)


def load_model():
    if not CUBICASA_WEIGHTS.is_file() or not (CUBICASA_DIR / "floortrans").is_dir():
        raise ValueError("请先配置 CubiCasa5k 源码和模型权重。")
    sys.path.insert(0, str(CUBICASA_DIR.resolve()))
    module = import_module("floortrans.models.hg_furukawa_original")
    network = module.hg_furukawa_original(n_classes=51)
    network.conv4_ = torch.nn.Conv2d(256, 44, bias=True, kernel_size=1)
    network.upsample = torch.nn.ConvTranspose2d(44, 44, kernel_size=4, stride=4)
    checkpoint = torch.load(CUBICASA_WEIGHTS, map_location="cpu", weights_only=True)
    network.load_state_dict(checkpoint["model_state"])
    return network.eval()


def analyze(raw):
    global model
    canvas, (left, top, width, height) = prepare_plan(raw)
    tensor = torch.from_numpy(np.array(canvas)).permute(2, 0, 1).float() / 127.5 - 1
    with model_lock, torch.inference_mode():
        if model is None:
            model = load_model()
        post = import_module("floortrans.post_prosessing")
        prediction = model(tensor.unsqueeze(0))
        vectors = post.split_prediction(prediction, (CUBICASA_SIZE, CUBICASA_SIZE), [21, 12, 11])
        shapes, types, rooms, kinds = post.get_polygons(vectors, .2, [1, 2])

    # Use room vectors plus wall vectors, then recover the outer ring of the largest connected footprint.
    # Exclude background, outdoor space and railings from the dwelling mask.
    mask = np.zeros((CUBICASA_SIZE, CUBICASA_SIZE), np.uint8)
    has_room = False
    for geometry, kind in zip(rooms, kinds):
        category = int(kind["class"])
        if category in (0, 1, 8):
            continue
        has_room |= category != 2 and not geometry.is_empty
        for polygon in getattr(geometry, "geoms", (geometry,)):
            if polygon.geom_type != "Polygon" or polygon.is_empty:
                continue
            cv2.fillPoly(mask, [np.rint(polygon.exterior.coords).astype(np.int32)], 1)
    for shape, kind in zip(shapes, types):
        if kind["type"] == "wall" and int(kind["class"]) == 2:
            cv2.fillPoly(mask, [np.rint(shape).astype(np.int32)], 1)
    if not has_room:
        raise ValueError("未识别到住宅内部，请换一张清晰的单套户型图。")
    mask = mask[top:top+height, left:left+width].copy()
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)
    if not contours or cv2.contourArea(contours[0]) < width * height * .02:
        raise ValueError("识别到的房屋外围不完整，请换图重试。")
    outer = contours[0]
    if len(contours) > 1 and cv2.contourArea(contours[1]) > cv2.contourArea(outer) * .30:
        raise ValueError("识别到多个较大区域，请上传单套住宅的户型图。")
    enclosed = np.zeros_like(mask)
    cv2.drawContours(enclosed, [outer], -1, 1, cv2.FILLED)
    x1, y1, x2, y2 = largest_rectangle(enclosed)
    return {
        "point": {"x": (x1 + x2) / (2 * width), "y": (y1 + y2) / (2 * height)},
        "outline": [[float(x / width), float(y / height)] for x, y in outer[:, 0]],
    }


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        # The model and Git metadata are server-side files, outside the assets exposed by HTTP.
        path = Path(self.translate_path(self.path))
        resolved = path.resolve()
        if not resolved.is_relative_to(SITE):
            self.send_error(404)
            return None
        relative = resolved.relative_to(SITE)
        if (
            (relative.parts and relative.parts[0].lower() in {"vendor", ".git"})
            or resolved.is_relative_to(CUBICASA_DIR.resolve())
            or resolved == CUBICASA_WEIGHTS.resolve()
        ):
            self.send_error(404)
            return None
        return super().send_head()

    def do_POST(self):
        if self.path != "/api/taiji":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_UPLOAD:
                self.send_json(413, {"error": "图片大小须在上传限制内。"})
                return
            self.send_json(200, analyze(self.rfile.read(length)))
        except (ValueError, UnidentifiedImageError) as error:
            self.send_json(422, {"error": str(error)})
        except Exception:
            import traceback
            traceback.print_exc()
            self.send_json(500, {"error": "模型暂时无法完成识别，请稍后重试。"})

    def send_json(self, status, data):
        payload = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8001)
    parser.add_argument("--cubicasa-dir", type=Path, default=CUBICASA_DIR, help="CubiCasa5k source directory")
    parser.add_argument(
        "--cubicasa-weights", type=Path, default=os.environ.get("CUBICASA_WEIGHTS"),
        help="Checkpoint file; defaults to model_best_val_loss_var.pkl in the source directory",
    )
    args = parser.parse_args()
    # A CLI override of the source directory also changes the default checkpoint location.
    CUBICASA_DIR = args.cubicasa_dir.expanduser().resolve()
    CUBICASA_WEIGHTS = (args.cubicasa_weights or CUBICASA_DIR / "model_best_val_loss_var.pkl").expanduser().resolve()
    with ThreadingHTTPServer((args.host, args.port), partial(Handler, directory=SITE)) as server:
        print(f"Serving on {args.host}:{args.port}", flush=True)
        server.serve_forever()
