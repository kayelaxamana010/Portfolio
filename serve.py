"""Local preview server for the portfolio.

Same as `python -m http.server`, but tells the browser never to cache, so every
edit shows up on a normal refresh. Run:  python serve.py   (then open http://localhost:5518)
"""
import functools
import http.server
import os
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 5518
ROOT = os.path.dirname(os.path.abspath(__file__))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with http.server.ThreadingHTTPServer(("", PORT), handler) as httpd:
        print(f"Portfolio running at http://localhost:{PORT}  (Ctrl+C to stop)")
        httpd.serve_forever()
