import http.server
import socketserver

PORT = 8000
HOST = "0.0.0.0"  # Permite conexiones desde cualquier dirección IP

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=".", **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

with socketserver.TCPServer((HOST, PORT), Handler) as httpd:
    print(f"Servidor iniciado en:")
    print(f"- Local: http://localhost:{PORT}")
    print(f"- Red local: http://192.168.1.45:{PORT}")
    print("\nPara acceder desde otros dispositivos en la misma red WiFi, usa la dirección de red local")
    print("\nPresiona Ctrl+C para detener el servidor")
    httpd.serve_forever()