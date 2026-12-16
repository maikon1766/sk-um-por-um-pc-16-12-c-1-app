# -*- coding: utf-8 -*-
"""🔧 SK UM POR UM — PROGRAMA DO COMPUTADOR (liga num terminal e abre o app)

Dois cliques neste arquivo (ou no terminal:  python SK-Um-por-Um-PC.py):
  • abre uma janela de terminal que É o app ligado (deixe aberta; fechar = desliga);
  • liga o terminal do computador (aba ⌨️ Terminal), sem Termux e sem digitar código;
  • liga a ponte das IAs que o navegador bloqueia (Monica…);
  • abre o app no Edge/Chrome como programa (sem barra de endereço).
Só aceita conexão deste computador. Só usa o que já vem com o Python."""
import base64
import os, sys, json, time, threading, secrets, subprocess, shutil, webbrowser, urllib.request, urllib.error, urllib.parse, ipaddress
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

AQUI = os.path.dirname(os.path.abspath(sys.argv[0] if getattr(sys, "frozen", False) else __file__))
sys.path.insert(0, AQUI)
APP = os.path.join(getattr(sys, "_MEIPASS", AQUI), "app") if getattr(sys, "frozen", False) else os.path.join(AQUI, "app")
if not os.path.isfile(os.path.join(APP, "index.html")) and os.path.isfile(os.path.join(AQUI, "index.html")): APP = AQUI
PORTA = 7730
PASTAS = {"processo": os.path.join(os.path.expanduser("~"), "sk", "processo"), "receitas": os.path.join(os.path.expanduser("~"), "sk", "receitas")}  # fixa: os dados do app (chaves, receitas, modelos) ficam guardados por endereço
WIN = os.name == "nt"
try: sys.stdout.reconfigure(errors="replace")
except Exception: pass
if WIN:
    try: os.system("")  # liga as cores no terminal do Windows
    except Exception: pass

import sk_terminal

DATAJUD_PUBLICA = "cDZHYzlZa0JadVREZDJCendQbXY6SkJlTzNjLV9TRENyQk1RdnFKZGRQdw=="  # chave PÚBLICA do DataJud (CNJ divulga no site)
IAS = {"openapi.monica.im", "api.deepseek.com", "api.openai.com", "api.mistral.ai", "api.perplexity.ai", "api.groq.com", "openrouter.ai", "api.anthropic.com"}
PDPJ = {"gateway.stg.cloud.pje.jus.br", "gateway.cloud.pje.jus.br", "domicilio-eletronico.pdpj.jus.br", "comunicaapi.pje.jus.br", "hcomunicaapi.cnj.jus.br", "api-publica.datajud.cnj.jus.br"}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"

def privado(host):
    if host in ("localhost",) or host.endswith(".local"): return True
    try: return ipaddress.ip_address(host).is_private or ipaddress.ip_address(host).is_loopback
    except ValueError: return False

class Tela(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json"})
    def __init__(self, *a, **k): super().__init__(*a, directory=APP, **k)
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()
    def _resp(self, cod, corpo, tipo="application/json; charset=utf-8", extra=None):
        if isinstance(corpo, str): corpo = corpo.encode("utf-8")
        self.send_response(cod); self.send_header("Content-Type", tipo); self.send_header("Content-Length", str(len(corpo)))
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(corpo)
    def _corpo(self):
        n = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(n) if n else b""
    def _origem_ok(self):
        o = self.headers.get("Origin")
        return not o or o.startswith("http://127.0.0.1:") or o.startswith("http://localhost:") or o == "null"
    def _buscar(self, url, metodo="GET", dados=None, cab=None, tempo=60):
        req = urllib.request.Request(url, data=dados, method=metodo, headers=cab or {})
        try: return urllib.request.urlopen(req, timeout=tempo)
        except urllib.error.HTTPError as e: return e
    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == "/proxy/pagina": return self._pagina(u)
        if u.path == "/pc/verificar": return self._verificar()
        if u.path == "/sk-status": return self._resp(200, json.dumps({"ok": True, "terminal": 7681, "so": "win32" if WIN else sys.platform, "casa": os.path.expanduser("~"), "processo": PASTAS["processo"], "receitas": PASTAS["receitas"]}, ensure_ascii=False))
        return super().do_GET()
    def do_HEAD(self):
        u = urllib.parse.urlparse(self.path)
        if u.path == "/proxy/pagina": return self._pagina(u)
        return super().do_HEAD()
    def do_POST(self):
        if not self._origem_ok(): return self._resp(403, '{"erro":"origem não permitida"}')
        u = urllib.parse.urlparse(self.path).path
        try:
            if u == "/proxy/datajud": return self._datajud()
            if u == "/proxy/pdpj": return self._pdpj()
            if u == "/proxy/ia": return self._ia("POST")
            if u == "/pc/gravar": return self._gravar()
            if u == "/pc/preparar-exe": return self._preparar_exe()
        except Exception as e:
            return self._resp(502, json.dumps({"erro": str(e)}, ensure_ascii=False))
        self._resp(404, '{"erro":"não existe"}')
    def _verificar(self):
        # 🧰 o que está instalado neste computador (só olha, não muda nada)
        itens = []
        for nome, cmd in VERIFICAR:
            try:
                p = subprocess.run(cmd, shell=True, capture_output=True, text=True, timeout=25, **({"creationflags": 0x08000000} if WIN else {}))
                saida = (p.stdout or p.stderr or "").strip().splitlines()
                ok = p.returncode == 0 and bool(saida)
                itens.append({"nome": nome, "ok": ok, "versao": (saida[0] if saida else "")[:80]})
            except Exception as e:
                itens.append({"nome": nome, "ok": False, "versao": str(e)[:80]})
        livre = shutil.disk_usage(os.path.expanduser("~")).free
        self._resp(200, json.dumps({"itens": itens, "livreGB": round(livre / 1e9, 1), "win": WIN}, ensure_ascii=False))
    def _preparar_exe(self):
        # 📦 escreve o projeto + o lançador numa pasta e devolve o comando que o PyInstaller roda no terminal
        if (self.headers.get("x-sk-token") or "").upper() != sk_terminal.codigo_atual().upper(): return self._resp(403, '{"erro":"código do terminal errado: feche e abra o SK-Um-por-Um-PC.py de novo"}')
        d = json.loads(self._corpo() or b"{}")
        nome = "".join(c if (c.isalnum() or c in "-_") else "-" for c in str(d.get("nome") or "MeuApp"))[:40].strip("-") or "MeuApp"
        arqs = d.get("arquivos") or {}
        if "index.html" not in arqs: return self._resp(400, '{"erro":"o projeto precisa de um index.html"}')
        base = os.path.join(os.path.expanduser("~"), "sk", "exe", nome)
        if os.path.isdir(base): shutil.rmtree(base, ignore_errors=True)
        for cam, txt in arqs.items():
            cam = os.path.normpath(str(cam)).lstrip("\\/")
            if cam.startswith(".."): continue
            alvo = os.path.join(base, "app", cam); os.makedirs(os.path.dirname(alvo), exist_ok=True)
            with open(alvo, "w", encoding="utf-8", newline="") as f: f.write(str(txt))
        with open(os.path.join(base, "iniciar.py"), "w", encoding="utf-8") as f: f.write(LANCADOR.replace("__NOME__", nome))
        down = os.path.join(os.path.expanduser("~"), "Downloads")
        if WIN:
            cmd = 'pushd "%s" && set "SKPY=python" & (where py >nul 2>nul && set "SKPY=py") & call %%SKPY%% -m PyInstaller --noconfirm --onefile --name "%s" --add-data "app;app" iniciar.py && copy /y "dist\\%s.exe" "%s\\" && echo. && echo PRONTO: %s.exe esta na pasta Downloads' % (base, nome, nome, down, nome)
        else:
            cmd = 'pushd "%s" >/dev/null && python3 -m PyInstaller --noconfirm --onefile --name "%s" --add-data "app:app" iniciar.py && cp -f "dist/%s" "%s/" && echo PRONTO: %s em Downloads' % (base, nome, nome, down, nome)
        self._resp(200, json.dumps({"comando": cmd, "pasta": base, "nome": nome}, ensure_ascii=False))
    def _gravar(self):
        # 📤 grava um arquivo na pasta sk\processo ou sk\receitas do computador (só com o código do terminal)
        if (self.headers.get("x-sk-token") or "").upper() != sk_terminal.codigo_atual().upper(): return self._resp(403, '{"erro":"código do terminal errado: abra o jurídico de novo pelo SK-Juridico-PC.py"}')
        d = json.loads(self._corpo() or b"{}")
        pasta = PASTAS.get(str(d.get("pasta") or ""))
        if not pasta: return self._resp(400, '{"erro":"pasta inválida"}')
        nome = "".join(c if (c.isalnum() or c in "._- ()") else "_" for c in os.path.basename(str(d.get("nome") or "arquivo")))[:120].strip(" .") or "arquivo"
        os.makedirs(pasta, exist_ok=True)
        cam = os.path.join(pasta, nome)
        with open(cam, "wb") as f: f.write(base64.b64decode(d.get("b64") or ""))
        self._resp(200, json.dumps({"caminho": cam}, ensure_ascii=False))
    def _datajud(self):
        d = json.loads(self._corpo() or b"{}"); alias = str(d.get("alias") or "")
        if not (3 <= len(alias) <= 12 and alias.replace("-", "").isalnum() and alias.lower() == alias): return self._resp(400, '{"erro":"tribunal inválido"}')
        r = self._buscar("https://api-publica.datajud.cnj.jus.br/api_publica_" + alias + "/_search", "POST", json.dumps(d.get("consulta") or {}).encode(), {"Authorization": "APIKey " + (os.environ.get("DATAJUD_KEY") or DATAJUD_PUBLICA), "Content-Type": "application/json"})
        self._resp(r.status if hasattr(r, "status") else r.code, r.read())
    def _pdpj(self):
        d = json.loads(self._corpo() or b"{}"); url = urllib.parse.urlparse(str(d.get("url") or ""))
        if url.scheme != "https" or url.hostname not in PDPJ: return self._resp(400, '{"erro":"endereço não permitido"}')
        cab = {k: str(v) for k, v in (d.get("cabecalhos") or {}).items() if k.lower() in ("authorization", "on-behalf-of", "accept")}
        r = self._buscar(url.geturl(), "GET", None, cab, 30)
        self._resp(getattr(r, "status", None) or r.code, r.read(), r.headers.get("Content-Type") or "application/json; charset=utf-8")
    def _ia(self, metodo):
        try: dest = urllib.parse.urlparse(self.headers.get("x-destino") or "")
        except Exception: dest = None
        if not dest or dest.scheme != "https" or dest.hostname not in IAS: return self._resp(400, '{"erro":"destino não permitido"}')
        cab = {k: self.headers[k] for k in ("Authorization", "Content-Type", "x-api-key", "anthropic-version", "Accept") if self.headers.get(k)}
        r = self._buscar(dest.geturl(), metodo, self._corpo(), cab, 300)
        self.send_response(getattr(r, "status", None) or r.code); self.send_header("Content-Type", r.headers.get("Content-Type") or "application/json"); self.end_headers()
        while True:  # vai passando aos pedaços (a resposta da IA aparece enquanto chega)
            b = r.read1(8192) if hasattr(r, "read1") else r.read(8192)
            if not b: break
            try: self.wfile.write(b); self.wfile.flush()
            except OSError: break
    def _pagina(self, u):
        alvo = urllib.parse.parse_qs(u.query).get("url", [""])[0]
        d = urllib.parse.urlparse(alvo)
        if d.scheme not in ("http", "https") or not d.hostname or privado(d.hostname): return self._resp(400, "endereço não permitido", "text/plain; charset=utf-8")
        try:
            r = self._buscar(alvo, "GET", None, {"User-Agent": UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "pt-BR,pt;q=0.9"}, 25)
            b = r.read(15 * 1024 * 1024 + 1)
            if len(b) > 15 * 1024 * 1024: return self._resp(413, "página grande demais", "text/plain; charset=utf-8")
            self._resp(getattr(r, "status", None) or r.code, b if self.command != "HEAD" else b"", r.headers.get("Content-Type") or "text/html; charset=utf-8", {"X-Url-Final": urllib.parse.quote(r.geturl() if hasattr(r, "geturl") else alvo, safe=":/?&=%#")})
        except Exception as e:
            self._resp(502, "Não consegui abrir: " + str(e), "text/plain; charset=utf-8")

VERIFICAR = [
    ("Python", "python --version" if WIN else "python3 --version"),
    ("pip", "python -m pip --version" if WIN else "python3 -m pip --version"),
    ("PyInstaller (fazer .exe)", "python -m PyInstaller --version" if WIN else "python3 -m PyInstaller --version"),
    ("Node.js", "node --version"),
    ("npm", "npm --version"),
    ("Git", "git --version"),
    ("winget (instalador do Windows)", "winget --version"),
    ("Ollama", "ollama --version"),
]
# o lançador que vai DENTRO do .exe: liga o app num terminal e abre no Edge/Chrome (igual este)
LANCADOR = r'''# -*- coding: utf-8 -*-
import os, sys, zlib, threading, subprocess, webbrowser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
NOME = "__NOME__"
APP = os.path.join(getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__))), "app")
PORTA = 7800 + zlib.crc32(NOME.encode()) % 150  # fixa por app: os dados ficam guardados
class T(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".wasm": "application/wasm"})
    def __init__(self, *a, **k): super().__init__(*a, directory=APP, **k)
    def log_message(self, *a): pass
def navegador():
    if os.name != "nt": return None
    for c in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Google\Chrome\Application\chrome.exe", os.path.join(os.environ.get("LOCALAPPDATA", ""), r"Google\Chrome\Application\chrome.exe")):
        if os.path.isfile(c): return c
url = "http://127.0.0.1:%d/index.html" % PORTA
try:
    srv = ThreadingHTTPServer(("127.0.0.1", PORTA), T)
except OSError:
    srv = None
print("=" * 50); print("  " + NOME + " ligado:  " + url); print("  Deixe esta janela aberta (fechar = desliga)."); print("=" * 50)
n = navegador()
try:
    subprocess.Popen([n, "--app=" + url]) if n else webbrowser.open(url)
except Exception:
    webbrowser.open(url)
if srv: srv.serve_forever()
'''

def achar_navegador():
    if not WIN: return None
    pf, pf86, la = os.environ.get("ProgramFiles", r"C:\Program Files"), os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)"), os.environ.get("LOCALAPPDATA", "")
    for c in (os.path.join(pf86, r"Microsoft\Edge\Application\msedge.exe"), os.path.join(pf, r"Microsoft\Edge\Application\msedge.exe"),
              os.path.join(pf, r"Google\Chrome\Application\chrome.exe"), os.path.join(pf86, r"Google\Chrome\Application\chrome.exe"), os.path.join(la, r"Google\Chrome\Application\chrome.exe")):
        if c and os.path.isfile(c): return c
    return None

def ligar_voz():
    kit = os.path.join(APP, "kits", "voz-francisco.py")
    if getattr(sys, "frozen", False) or not os.path.isfile(kit): return "—"
    try:
        import importlib.util
        if importlib.util.find_spec("edge_tts") is None: return "desligada (para ligar, rode uma vez no terminal:  pip install edge-tts)"
    except Exception: return "—"
    try:
        kw = {"creationflags": 0x08000000} if WIN else {}
        subprocess.Popen([sys.executable, kit], cwd=os.path.dirname(kit), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **kw)
        return "ligada (Francisco)"
    except Exception as e: return "não ligou: " + str(e)

def main():
    if not os.path.isfile(os.path.join(APP, "index.html")):
        print("❌ Não achei a pasta 'app' ao lado deste arquivo. Descompacte o zip inteiro e rode de novo.")
        input("Enter para fechar..."); return
    token = secrets.token_hex(4).upper()
    term_novo = sk_terminal.ligar_em_fundo(token, os.path.expanduser("~"))
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", PORTA), Tela)
    except OSError:
        srv = None
    url = "http://127.0.0.1:%d/index.html?skterm=%s" % (PORTA, token)
    print("=" * 58)
    print("  🔧  SK UM POR UM — PROGRAMA DO COMPUTADOR")
    print("=" * 58)
    if srv is None:
        print("  O SK Um por Um JÁ ESTAVA LIGADO (outra janela). Só abri a tela de novo.")
    else:
        print("  ✅ App ligado:       http://127.0.0.1:%d" % PORTA)
    print("  ✅ Terminal do PC:    " + ("ligado" if term_novo else "já estava ligado") + " (aba ⌨️ Terminal)")
    print("  ✅ Ponte das IAs:     Monica e as outras que o navegador bloqueia")
    print("")
    print("  DEIXE ESTA JANELA ABERTA (pode minimizar). Fechar = desliga o app.")
    print("  Se a tela não abrir sozinha, cole no navegador:  http://127.0.0.1:%d" % PORTA)
    print("=" * 58)
    nav = achar_navegador()
    try:
        if nav: subprocess.Popen([nav, "--app=" + url, "--window-size=1200,880"])
        else: webbrowser.open(url)
    except Exception:
        webbrowser.open(url)
    if srv is None:
        time.sleep(4); return
    try: srv.serve_forever()
    except KeyboardInterrupt: pass

if __name__ == "__main__":
    main()
