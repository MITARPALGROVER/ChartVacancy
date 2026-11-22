import http.server
import socketserver
import urllib.request
import urllib.error
import json
import os
import sys
import time

PORT = 5500

class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

class ProxyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path.startswith('/api/'):
            endpoint = self.path[len('/api/'):]
            target_url = f'https://www.irctc.co.in/online-charts/api/{endpoint}'
            
            content_length = int(self.headers.get('Content-Length', 0))
            post_data = self.rfile.read(content_length)

            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Content-Type': 'application/json',
                'Accept': 'application/json, text/plain, */*',
                'Origin': 'https://www.irctc.co.in',
                'Referer': 'https://www.irctc.co.in/online-charts/',
                'Connection': 'close'
            }

            max_retries = 3
            last_error = None
            response_sent = False

            for attempt in range(max_retries):
                timeout_val = 8 if attempt == 0 else 12
                t0 = time.time()
                try:
                    req = urllib.request.Request(
                        target_url,
                        data=post_data,
                        headers=headers
                    )
                    with urllib.request.urlopen(req, timeout=timeout_val) as response:
                        body = response.read()
                        self.send_response(response.status)
                        self.send_header('Content-Type', 'application/json')
                        self.end_headers()
                        self.wfile.write(body)
                        response_sent = True
                        elapsed = time.time() - t0
                        print(f"[{time.strftime('%H:%M:%S')}] -> {endpoint} SUCCESS (Attempt {attempt+1}, {elapsed:.2f}s, {len(body)} bytes)", flush=True)
                        return
                except urllib.error.HTTPError as e:
                    try:
                        err_body = e.read()
                        self.send_response(e.code)
                        self.send_header('Content-Type', 'application/json')
                        self.end_headers()
                        self.wfile.write(err_body)
                        response_sent = True
                        print(f"[{time.strftime('%H:%M:%S')}] -> {endpoint} IRCTC HTTP {e.code} ({len(err_body)} bytes)", flush=True)
                        return
                    except Exception:
                        pass
                except Exception as e:
                    last_error = e
                    elapsed = time.time() - t0
                    print(f"[{time.strftime('%H:%M:%S')}] -> {endpoint} Attempt {attempt+1} failed in {elapsed:.2f}s: {type(e).__name__}: {e}", flush=True)
                    if attempt < max_retries - 1:
                        time.sleep(0.6)

            if not response_sent:
                print(f"[{time.strftime('%H:%M:%S')}] -> {endpoint} ALL {max_retries} RETRIES FAILED: {last_error}", flush=True)
                self.send_response(502)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({
                    'error': f'IRCTC server is busy or timed out. Please retry ({str(last_error)})'
                }).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

def run_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    with ThreadingHTTPServer(("", PORT), ProxyHTTPRequestHandler) as httpd:
        print(f"=====================================================", flush=True)
        print(f"  RailVacancy Multi-Threaded Server running at:", flush=True)
        print(f"  -> http://localhost:{PORT}", flush=True)
        print(f"  -> http://127.0.0.1:{PORT}", flush=True)
        print(f"  Proxying /api/* -> https://www.irctc.co.in/online-charts/api/*", flush=True)
        print(f"  Multi-threaded + Fast Auto-Retry (prevents 502 Gateway errors)", flush=True)
        print(f"=====================================================", flush=True)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.", flush=True)

if __name__ == '__main__':
    run_server()
