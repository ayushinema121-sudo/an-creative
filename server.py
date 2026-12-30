#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
AN Creative — Content Studio (local server)
===========================================
यह छोटा server आपकी वेबसाइट को localhost पर चलाता है और Content Studio
(admin.html) से किए गए बदलावों को असली files में save करता है:

  content.json          -> सारे texts / links / settings
  assets/uploads/...    -> upload की गई photos, videos, PDFs

चलाने का तरीका:
  python server.py        (या start-studio.bat पर double-click)

ध्यान दें: यह server सिर्फ 127.0.0.1 (आपके computer) पर चलता है — internet पर
public नहीं होता। Website publish करने के लिए पूरा folder (content.json और
assets/uploads सहित) Netlify Drop / GitHub Pages पर upload कर दें।
"""

import argparse
import json
import os
import re
import secrets
import shutil
import sys
import time
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlsplit

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "assets", "uploads")
CONTENT_FILE = os.path.join(BASE_DIR, "content.json")
BACKUP_FILE = os.path.join(BASE_DIR, "content.backup.json")

ALLOWED_EXT = {
    ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".avif", ".svg",
    ".mp4", ".webm", ".mov", ".m4v", ".ogv",
    ".pdf",
}
MAX_UPLOAD = 300 * 1024 * 1024   # 300 MB per file
MAX_JSON = 3 * 1024 * 1024       # 3 MB for content.json
ORPHAN_GRACE_SECONDS = 10 * 60   # नए upload को delete करने से पहले इतना समय दें
UPLOAD_URL_RE = re.compile(r"assets/uploads/([A-Za-z0-9._-]+)")


class StudioHandler(SimpleHTTPRequestHandler):
    """Static files + छोटे JSON API (/api/ping, /api/content, /api/upload)."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    # ---------- headers ----------
    def end_headers(self):
        path = urlsplit(self.path).path.lower()
        if path.startswith("/api/") or path in ("", "/") or path.endswith((".html", ".js", ".css", ".json")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        # API calls का शोर console में नहीं चाहिए
        if "/api/" in (self.path or ""):
            return
        try:
            super().log_message(fmt, *args)
        except Exception:
            # console/pipe बंद हो जाए तो भी requests काम करती रहें
            pass

    # ---------- helpers ----------
    def _json(self, status, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def _read_content(self):
        try:
            with open(CONTENT_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
            return data if isinstance(data, dict) else {}
        except FileNotFoundError:
            return {}
        except (OSError, ValueError):
            return {}

    def _content_length(self):
        try:
            return int(self.headers.get("Content-Length", "0") or "0")
        except ValueError:
            return 0

    # ---------- GET ----------
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/ping":
            return self._json(200, {"ok": True, "app": "an-creative-studio"})
        if path == "/api/content":
            return self._json(200, self._read_content())
        if path.startswith("/api/"):
            return self._json(404, {"ok": False, "error": "Not found"})
        return super().do_GET()

    # ---------- POST ----------
    def do_POST(self):
        parts = urlsplit(self.path)
        if parts.path == "/api/content":
            return self._save_content()
        if parts.path == "/api/upload":
            name = parse_qs(parts.query).get("name", ["file"])[0]
            return self._upload(name)
        return self._json(404, {"ok": False, "error": "Not found"})

    # ---------- API: upload file ----------
    def _upload(self, original_name):
        original_name = os.path.basename(unquote(original_name or "file"))
        ext = os.path.splitext(original_name)[1].lower()
        if ext not in ALLOWED_EXT:
            return self._json(400, {
                "ok": False,
                "error": "यह file type allowed नहीं है — सिर्फ photo (JPG/PNG/WEBP), video (MP4/WEBM/MOV) या PDF चलेगी।",
            })

        length = self._content_length()
        if length <= 0:
            return self._json(400, {"ok": False, "error": "File खाली है।"})
        if length > MAX_UPLOAD:
            return self._json(413, {"ok": False, "error": "File बहुत बड़ी है (max 300 MB)।"})

        os.makedirs(UPLOAD_DIR, exist_ok=True)
        fname = "{}-{}{}".format(int(time.time() * 1000), secrets.token_hex(3), ext)
        dest = os.path.join(UPLOAD_DIR, fname)

        remaining = length
        try:
            with open(dest, "wb") as f:
                while remaining > 0:
                    chunk = self.rfile.read(min(1024 * 1024, remaining))
                    if not chunk:
                        break
                    f.write(chunk)
                    remaining -= len(chunk)
        except OSError:
            self._safe_remove(dest)
            return self._json(500, {"ok": False, "error": "File save नहीं हो पाई।"})

        if remaining > 0:
            self._safe_remove(dest)
            return self._json(400, {"ok": False, "error": "Upload अधूरा रह गया — फिर से try करें।"})

        return self._json(200, {
            "ok": True,
            "url": "assets/uploads/" + fname,
            "name": original_name,
            "size": length,
        })

    # ---------- API: save content.json ----------
    def _save_content(self):
        length = self._content_length()
        if length <= 0:
            return self._json(400, {"ok": False, "error": "खाली data।"})
        if length > MAX_JSON:
            return self._json(413, {"ok": False, "error": "Data बहुत बड़ा है।"})

        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return self._json(400, {"ok": False, "error": "Data सही format में नहीं है।"})
        if not isinstance(data, dict):
            return self._json(400, {"ok": False, "error": "Data सही format में नहीं है।"})

        data.setdefault("version", 1)
        data["updatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%S")

        tmp = CONTENT_FILE + ".tmp"
        try:
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            if os.path.exists(CONTENT_FILE):
                try:
                    shutil.copyfile(CONTENT_FILE, BACKUP_FILE)
                except OSError:
                    pass
            os.replace(tmp, CONTENT_FILE)
        except OSError as e:
            self._safe_remove(tmp)
            return self._json(500, {"ok": False, "error": "Save नहीं हो पाया: {}".format(e)})

        removed = self._cleanup_uploads(data)
        return self._json(200, {
            "ok": True,
            "updatedAt": data["updatedAt"],
            "removedFiles": removed,
        })

    # ---------- cleanup ----------
    def _cleanup_uploads(self, data):
        """content.json में जिन upload files का ज़िक्र नहीं है, पुरानी बची files हटा दें।"""
        if not os.path.isdir(UPLOAD_DIR):
            return 0
        try:
            used = set(UPLOAD_URL_RE.findall(json.dumps(data, ensure_ascii=False)))
        except (TypeError, ValueError):
            return 0

        removed = 0
        now = time.time()
        for fname in os.listdir(UPLOAD_DIR):
            full = os.path.join(UPLOAD_DIR, fname)
            # .gitkeep jaise hidden files ko cleanup se bachayein
            if not os.path.isfile(full) or fname in used or fname.startswith("."):
                continue
            try:
                if now - os.path.getmtime(full) < ORPHAN_GRACE_SECONDS:
                    continue
                os.remove(full)
                removed += 1
            except OSError:
                pass
        return removed

    @staticmethod
    def _safe_remove(path):
        try:
            os.remove(path)
        except OSError:
            pass


def main():
    parser = argparse.ArgumentParser(description="AN Creative — Content Studio local server")
    parser.add_argument("--port", type=int, default=8000, help="पहला port (default 8000)")
    parser.add_argument("--no-browser", action="store_true", help="browser अपने आप न खोलें")
    args = parser.parse_args()

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    server = None
    port = args.port
    for candidate in range(args.port, args.port + 20):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", candidate), StudioHandler)
            port = candidate
            break
        except OSError:
            continue

    if server is None:
        print("ERROR: कोई free port नहीं मिला ({} से {} तक)।".format(args.port, args.port + 19))
        sys.exit(1)

    base = "http://127.0.0.1:{}".format(port)
    print("")
    print("  ============================================================")
    print("   AN Creative — Content Studio chal raha hai (server mode)")
    print("  ============================================================")
    print("   Website        : {}".format(base + "/index.html"))
    print("   Content Studio : {}".format(base + "/admin.html"))
    print("   Band karne ke liye: is window me Ctrl + C dabayein")
    print("  ============================================================")
    print("")

    if not args.no_browser:
        try:
            webbrowser.open(base + "/admin.html")
        except Exception:
            pass

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer band ho gaya. Dhanyavaad!")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
