"""Servidor do hotsite da maratona, só com a biblioteca padrão do Python.

Como usar:
    python servidor.py
Depois abra http://localhost:8000 no navegador.
As inscrições válidas são salvas no arquivo inscricoes.csv.
"""
import csv
import json
import os
from http.server import HTTPServer, SimpleHTTPRequestHandler

PORTA = 8000
ARQUIVO_CSV = "inscricoes.csv"
CAMPOS = ["nome", "endereco", "filiacao", "nascimento", "peso", "altura", "imc"]


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/inscrever":
            self.send_error(404, "Caminho não encontrado")
            return

        tamanho = int(self.headers.get("Content-Length", 0))
        dados = json.loads(self.rfile.read(tamanho))

        primeira_vez = not os.path.exists(ARQUIVO_CSV)
        with open(ARQUIVO_CSV, "a", newline="", encoding="utf-8") as arquivo:
            escritor = csv.DictWriter(arquivo, fieldnames=CAMPOS, extrasaction="ignore")
            if primeira_vez:
                escritor.writeheader()
            escritor.writerow(dados)

        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b'{"ok": true}')


if __name__ == "__main__":
    # Garante que os arquivos do site sejam servidos a partir desta pasta
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print(f"Hotsite rodando em http://localhost:{PORTA} (Ctrl+C para parar)")
    HTTPServer(("localhost", PORTA), Handler).serve_forever()
