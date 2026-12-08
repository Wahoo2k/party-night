# Local server for the repo: `python3 tools/serve.py [port]` (default 8765), from the repo folder.
# Use this rather than `python3 -m http.server`: that one queues only 5 connections, so when several headless
# pages load at once (play-throughs, e2e tests running side by side) it resets connections and pages never start.
import functools, http.server, os, sys

class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 256
    daemon_threads = True

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
print(f'Serving {root} on http://localhost:{port}/', flush=True)
Server(('', port), functools.partial(Quiet, directory=root)).serve_forever()
