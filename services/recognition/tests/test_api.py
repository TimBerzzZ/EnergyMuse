import http.client
import io
import json
from pathlib import Path
import sys
from threading import Thread
import unittest
from unittest.mock import patch

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import plan_server


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = plan_server.ThreadingHTTPServer(("127.0.0.1", 0), plan_server.Handler)
        cls.thread = Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def request(self, method, path, body=None, headers=None):
        connection = http.client.HTTPConnection("127.0.0.1", self.server.server_port, timeout=5)
        try:
            connection.request(method, path, body=body, headers=headers or {})
            response = connection.getresponse()
            return response.status, dict(response.getheaders()), response.read()
        finally:
            connection.close()

    def test_health_without_model_loading(self):
        with patch.object(plan_server, "load_model", side_effect=AssertionError("health loaded model")):
            status, headers, raw = self.request("GET", "/health")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw), {"status": "ok"})
        self.assertNotIn("Access-Control-Allow-Origin", headers)

    def test_legacy_health_alias(self):
        with patch.object(plan_server, "load_model", side_effect=AssertionError("health loaded model")):
            status, _, raw = self.request("GET", "/healthz")
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw), {"status": "ok"})

    def test_health_preflight(self):
        for path in ["/health", "/healthz"]:
            with self.subTest(path=path):
                status, headers, raw = self.request("OPTIONS", path, headers={
                    "Origin": "https://timberzzz.github.io", "Access-Control-Request-Method": "GET",
                })
                self.assertEqual(status, 204)
                self.assertEqual(raw, b"")
                self.assertEqual(headers["Access-Control-Allow-Methods"], "GET, OPTIONS")
                self.assertEqual(headers["Access-Control-Allow-Origin"], "https://timberzzz.github.io")

    def test_raw_bytes_contract_and_cors(self):
        result = {"point": {"x": 0.4, "y": 0.6}, "outline": [[0.1, 0.2], [0.7, 0.8]]}
        image = b"raw-image-bytes"
        with patch.object(plan_server, "analyze", return_value=result) as analyze:
            status, headers, raw = self.request("POST", "/api/taiji", image, {
                "Origin": "https://timberzzz.github.io", "Content-Type": "image/png",
            })
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(raw), result)
        self.assertEqual(headers["Access-Control-Allow-Origin"], "https://timberzzz.github.io")
        analyze.assert_called_once_with(image)

    def test_preflight(self):
        for origin in plan_server.DEFAULT_CORS_ORIGINS:
            with self.subTest(origin=origin):
                status, headers, raw = self.request("OPTIONS", "/api/taiji", headers={
                    "Origin": origin, "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type",
                })
                self.assertEqual(status, 204)
                self.assertEqual(raw, b"")
                self.assertEqual(headers["Access-Control-Allow-Origin"], origin)
                self.assertEqual(headers["Access-Control-Allow-Methods"], "POST, OPTIONS")

    def test_unapproved_origin_and_header(self):
        for headers in [
            {"Origin": "https://example.com"},
            {"Origin": "https://timberzzz.github.io", "Access-Control-Request-Headers": "authorization"},
        ]:
            with self.subTest(headers=headers):
                status, response_headers, _ = self.request("OPTIONS", "/api/taiji", headers=headers)
                self.assertEqual(status, 403)
                if headers["Origin"] == "https://example.com":
                    self.assertNotIn("Access-Control-Allow-Origin", response_headers)

    def test_invalid_and_truncated_images(self):
        png = io.BytesIO()
        Image.new("RGB", (8, 8), "white").save(png, format="PNG")
        for image in [b"not an image", png.getvalue()[:45]]:
            with self.subTest(image=image):
                status, _, raw = self.request("POST", "/api/taiji", image)
                self.assertEqual(status, 422)
                self.assertEqual(json.loads(raw), {"error": "图片无法读取，请上传完整的图片文件。"})

    def test_upload_size_guard(self):
        status, _, raw = self.request("POST", "/api/taiji", headers={
            "Content-Length": str(plan_server.MAX_UPLOAD + 1),
        })
        self.assertEqual(status, 413)
        self.assertIn("error", json.loads(raw))

    def test_pixel_guard(self):
        image = io.BytesIO()
        Image.new("L", (5000, 4001)).save(image, format="PNG")
        status, _, raw = self.request("POST", "/api/taiji", image.getvalue())
        self.assertEqual(status, 422)
        self.assertEqual(json.loads(raw), {"error": "图片不能超过2000万像素"})

    def test_no_static_files(self):
        for path in ["/", "/plan_server.py", "/models/model_best_val_loss_var.pkl", "/vendor/CubiCasa5k/LICENSE"]:
            with self.subTest(path=path):
                status, _, raw = self.request("GET", path)
                self.assertEqual(status, 404)
                self.assertEqual(json.loads(raw), {"error": "接口不存在。"})

    def test_internal_errors_are_redacted(self):
        with patch.object(plan_server, "analyze", side_effect=RuntimeError("/private/model/file")):
            with self.assertLogs(level="ERROR"):
                status, _, raw = self.request("POST", "/api/taiji", b"x")
        self.assertEqual(status, 500)
        self.assertNotIn(b"/private", raw)
        self.assertEqual(json.loads(raw), {"error": "模型暂时无法完成识别，请稍后重试。"})


if __name__ == "__main__":
    unittest.main()
