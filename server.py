import http.server
import socketserver

PORT = 8000

class NoCacheHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

with socketserver.TCPServer(("", PORT), NoCacheHTTPRequestHandler) as httpd:
    print(f"Sunucu baslatildi: http://localhost:{PORT}")
    print("Tarayici onbellegi (cache) devre disi birakildi. Guncellemeler aninda gorunecek.")
    print("Kapatmak icin CTRL+C'ye basabilirsiniz...")
    httpd.serve_forever()
