"""HTTP-only floor-plan recognition API using the original CubiCasa pipeline."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
import argparse
import io
import json
import logging
import os
import sys
from importlib import import_module

import cv2
import numpy as np
import torch
from PIL import Image, ImageOps, UnidentifiedImageError

SITE = Path(__file__).resolve().parent
BUNDLED_CUBICASA = SITE / "vendor" / "CubiCasa5k"
CUBICASA_DIR = Path(os.environ.get("CUBICASA_DIR", BUNDLED_CUBICASA)).expanduser()
CUBICASA_WEIGHTS = Path(os.environ.get(
    "CUBICASA_WEIGHTS", SITE / "models" / "model_best_val_loss_var.pkl"
)).expanduser()
CUBICASA_SIZE = 512
model = None
model_lock = Lock()
MAX_UPLOAD = 16 * 1024 * 1024
MAX_PIXELS = 20_000_000
DEFAULT_CORS_ORIGINS = (
    "https://timberzzz.github.io",
    "http://127.0.0.1:3000",
    "http://localhost:3000",
)
ALLOWED_ORIGINS = frozenset(
    origin.strip() for origin in os.environ.get(
        "CORS_ALLOWED_ORIGINS", ",".join(DEFAULT_CORS_ORIGINS)
    ).split(",") if origin.strip()
)
if "*" in ALLOWED_ORIGINS:
    raise ValueError("CORS_ALLOWED_ORIGINS must contain explicit origins, not '*'.")
torch.set_num_threads(4)


class PlanInputError(ValueError):
    """A validated, user-facing image or recognition error."""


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
    try:
        with Image.open(io.BytesIO(raw)) as source:
            if source.width * source.height > MAX_PIXELS:
                raise PlanInputError("图片不能超过2000万像素")
            rgba = ImageOps.exif_transpose(source).convert("RGBA")
            original = Image.new("RGBA", rgba.size, "white")
            original.alpha_composite(rgba)
    except Image.DecompressionBombError as error:
        raise PlanInputError("图片不能超过2000万像素") from error
    except PlanInputError:
        raise
    except (UnidentifiedImageError, OSError, SyntaxError, EOFError, ValueError) as error:
        raise PlanInputError("图片无法读取，请上传完整的图片文件。") from error
    ratio = CUBICASA_SIZE / max(original.size)
    width, height = (max(1, round(size * ratio)) for size in original.size)
    left = (CUBICASA_SIZE - width) // 2
    top = (CUBICASA_SIZE - height) // 2
    canvas = Image.new("RGB", (CUBICASA_SIZE, CUBICASA_SIZE), "white")
    canvas.paste(original.convert("RGB").resize((width, height), Image.Resampling.LANCZOS), (left, top))
    return canvas, (left, top, width, height)


def load_model():
    if not CUBICASA_WEIGHTS.is_file() or not (CUBICASA_DIR / "floortrans").is_dir():
        raise RuntimeError("CubiCasa5k source or model weights are missing.")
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
        raise PlanInputError("未识别到住宅内部，请换一张清晰的单套户型图。")
    mask = mask[top:top+height, left:left+width].copy()
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    contours = sorted(contours, key=cv2.contourArea, reverse=True)
    if not contours or cv2.contourArea(contours[0]) < width * height * .02:
        raise PlanInputError("识别到的房屋外围不完整，请换图重试。")
    outer = contours[0]
    if len(contours) > 1 and cv2.contourArea(contours[1]) > cv2.contourArea(outer) * .30:
        raise PlanInputError("识别到多个较大区域，请上传单套住宅的户型图。")
    enclosed = np.zeros_like(mask)
    cv2.drawContours(enclosed, [outer], -1, 1, cv2.FILLED)
    x1, y1, x2, y2 = largest_rectangle(enclosed)
    return {
        "point": {"x": (x1 + x2) / (2 * width), "y": (y1 + y2) / (2 * height)},
        "outline": [[float(x / width), float(y / height)] for x, y in outer[:, 0]],
    }


class Handler(BaseHTTPRequestHandler):
    # Responses deliberately omit Python and host version information.
    server_version = "EnergyMuse"
    sys_version = ""

    def setup(self):
        super().setup()
        self.connection.settimeout(30)

    def origin_allowed(self):
        origin = self.headers.get("Origin")
        return origin is None or origin in ALLOWED_ORIGINS

    def check_origin(self):
        if self.origin_allowed():
            return True
        self.send_json(403, {"error": "不允许此来源访问识别服务。"})
        return False

    def do_GET(self):
        if not self.check_origin():
            return
        if self.path in {"/health", "/healthz"}:
            # Liveness only; do not load a large model on a health probe.
            self.send_json(200, {"status": "ok"})
        else:
            self.send_json(404, {"error": "接口不存在。"})

    def do_OPTIONS(self):
        if not self.check_origin():
            return
        methods = {"/api/taiji": "POST", "/health": "GET", "/healthz": "GET"}
        if self.path not in methods:
            self.send_json(404, {"error": "接口不存在。"})
            return
        requested_method = self.headers.get("Access-Control-Request-Method", "")
        requested_headers = {
            header.strip().lower() for header in self.headers.get(
                "Access-Control-Request-Headers", ""
            ).split(",") if header.strip()
        }
        if requested_method not in ("", methods[self.path]) or requested_headers - {"content-type"}:
            self.send_json(403, {"error": "不允许此跨域请求。"})
            return
        self.send_response(204)
        self.send_cors_headers()
        self.send_header("Access-Control-Allow-Methods", f"{methods[self.path]}, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Max-Age", "600")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        if not self.check_origin():
            return
        if self.path != "/api/taiji":
            self.send_json(404, {"error": "接口不存在。"})
            return
        try:
            if self.headers.get("Transfer-Encoding") or len(self.headers.get_all("Content-Length", [])) > 1:
                self.send_json(400, {"error": "上传格式无效，请重新选择图片。"})
                return
            try:
                length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                self.send_json(400, {"error": "上传格式无效，请重新选择图片。"})
                return
            if not 0 < length <= MAX_UPLOAD:
                self.send_json(413, {"error": "图片大小须在上传限制内。"})
                return
            raw = self.rfile.read(length)
            if len(raw) != length:
                self.send_json(400, {"error": "图片上传不完整，请重试。"})
                return
            self.send_json(200, analyze(raw))
        except PlanInputError as error:
            self.send_json(422, {"error": str(error)})
        except TimeoutError:
            self.send_json(408, {"error": "图片上传超时，请重试。"})
        except Exception:
            logging.exception("Floor plan recognition failed")
            self.send_json(500, {"error": "模型暂时无法完成识别，请稍后重试。"})

    def send_cors_headers(self):
        origin = self.headers.get("Origin")
        if origin in ALLOWED_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
        self.send_header("Vary", "Origin")

    def send_json(self, status, data):
        payload = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_cors_headers()
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=int(os.environ.get("PORT", "8080")))
    parser.add_argument("--cubicasa-dir", type=Path, default=CUBICASA_DIR, help="CubiCasa5k source directory")
    parser.add_argument(
        "--cubicasa-weights", type=Path, default=CUBICASA_WEIGHTS,
        help="Checkpoint file; defaults to models/model_best_val_loss_var.pkl",
    )
    args = parser.parse_args()
    CUBICASA_DIR = args.cubicasa_dir.expanduser().resolve()
    CUBICASA_WEIGHTS = args.cubicasa_weights.expanduser().resolve()
    with ThreadingHTTPServer((args.host, args.port), Handler) as server:
        print(f"Recognition API listening on {args.host}:{args.port}", flush=True)
        server.serve_forever()
