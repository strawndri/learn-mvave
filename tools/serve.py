"""Serve the site for development without browser caching.

`python3 -m http.server` sends no Cache-Control header, so browsers keep old copies of the
JS modules and an edit may not show after a reload. This server tells the browser to always
ask again. Usage: python3 tools/serve.py [port] (default 8000), from the project folder.
"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    root = Path(__file__).resolve().parent.parent
    handler = partial(NoCacheHandler, directory=str(root))
    print(f"serving {root} at http://localhost:{port}")
    ThreadingHTTPServer(("", port), handler).serve_forever()


if __name__ == "__main__":
    main()
