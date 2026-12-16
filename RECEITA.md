# 🧬 Receita para recriar: SK Um por Um

_Gerada sem IA, lendo 64 arquivo(s). Serve para remontar este app como HTML modular — com qualquer IA, um arquivo por vez._

## 1. O que é

- **Nome:** SK Um por Um
- **Partes de código:** 16 (2 tela, 13 logica, 0 servidor, 0 dados, 1 estilo)
- **Tem servidor (rotas /api):** não — dá para ser só HTML
- **Peças de fora (bibliotecas):** electron, fs, http, path, react, react-dom

## 2. Estrutura modular proposta

```
index.html            ← a página; chama os módulos NA ORDEM
css/app.css           ← o visual
js/00-core.js         ← a "locomotiva": cria window.APP (registrar, guardar, avisar)
js/10-base.js         ← SK Um por Um — 00-base.js · o básico: estado, guardar no aparelho, avi (era app/js/00-base.js)
js/15-projeto.js      ← SK Um por Um — 10-projeto.js · 📁 importar o projeto (.zip, arquivos o (era app/js/10-projeto.js)
js/20-mapa.js         ← SK Um por Um — 20-mapa.js · 🧭 MAPEADOR: quem importa quem, a ORDEM pa (era app/js/20-mapa.js)
js/25-fatiar.js       ← SK Um por Um — 30-fatiar.js · ✂️ SECADOR: corta arquivo grande em part (era app/js/30-fatiar.js)
js/30-ia.js           ← SK Um por Um — 40-ia.js · 🤖 IA ECONÔMICA: você escolhe qual (chave fi (era app/js/40-ia.js)
js/35-converter.js    ← SK Um por Um — 50-converter.js · 🔁 CONVERTER UM POR UM Escolhe o arqu (era app/js/50-converter.js)
js/40-previa.js       ← SK Um por Um — 60-previa.js · 👁 PRÉVIA: roda o projeto ORIGINAL, o CO (era app/js/60-previa.js)
js/45-terminal.js     ← SK Um por Um — 70-terminal.js · ⌨️ TERMINAL para TESTAR o projeto (npm (era app/js/70-terminal.js)
js/50-previa-viva.js  ← AI Studio — previa-viva.js (11/12-A) · 👁 PRÉVIA QUE RODA PROJETO MODU (era app/js/previa-viva.js)
js/55-sk-terminal.js  ← -*- coding: utf-8 -*- (era sk_terminal.py)
js/60-sk-um-por-um-pc.js← -*- coding: utf-8 -*- (era SK-Um-por-Um-PC.py)
js/65-app.js          ← SK Um por Um (era app/index.html)
js/70-inicio.js       ← SK-Um-por-Um-PC-16-12-C (1) — SK-Um-por-Um-PC-16-12-C (1) (era index.html)
js/99-app.js          ← o último: monta a tela com o que embarcou
```

## 3. As partes, uma por uma

| # | Era | Vira | Tipo | O que faz | Usa |
|---|---|---|---|---|---|
| 1 | `app/js/00-base.js` | `js/10-base.js` | logica | SK Um por Um — 00-base.js · o básico: estado, guardar no aparelho, avisos, baixar/copiar | — |
| 2 | `app/js/10-projeto.js` | `js/15-projeto.js` | logica | SK Um por Um — 10-projeto.js · 📁 importar o projeto (.zip, arquivos ou pasta) e ver todos | — |
| 3 | `app/js/20-mapa.js` | `js/20-mapa.js` | logica | SK Um por Um — 20-mapa.js · 🧭 MAPEADOR: quem importa quem, a ORDEM para converter (primei | — |
| 4 | `app/js/30-fatiar.js` | `js/25-fatiar.js` | logica | SK Um por Um — 30-fatiar.js · ✂️ SECADOR: corta arquivo grande em partes (sem cortar no me | — |
| 5 | `app/js/40-ia.js` | `js/30-ia.js` | logica | SK Um por Um — 40-ia.js · 🤖 IA ECONÔMICA: você escolhe qual (chave fica só no aparelho).  | — |
| 6 | `app/js/50-converter.js` | `js/35-converter.js` | logica | SK Um por Um — 50-converter.js · 🔁 CONVERTER UM POR UM Escolhe o arquivo (na ordem do 🧭  | — |
| 7 | `app/js/60-previa.js` | `js/40-previa.js` | logica | SK Um por Um — 60-previa.js · 👁 PRÉVIA: roda o projeto ORIGINAL, o CONVERTIDO ou SÓ UM ar | , main.jsx |
| 8 | `app/js/70-terminal.js` | `js/45-terminal.js` | logica | SK Um por Um — 70-terminal.js · ⌨️ TERMINAL para TESTAR o projeto (npm install, rodar, mon | — |
| 9 | `app/js/99-app.js` | css/app.css | logica | SK Um por Um — 99-app.js · liga as abas, o tema e carrega o que estava guardado | — |
| 10 | `app/js/previa-viva.js` | `js/50-previa-viva.js` | logica | AI Studio — previa-viva.js (11/12-A) · 👁 PRÉVIA QUE RODA PROJETO MODULAR Pega TODOS os ar | — |
| 11 | `electron/main.cjs` | css/app.css | logica | Programa do Windows feito pelo Mini SK: abre o index.html deste projeto numa janela | package.json |
| 12 | `sk_terminal.py` | `js/55-sk-terminal.js` | logica | -*- coding: utf-8 -*- | — |
| 13 | `SK-Um-por-Um-PC.py` | `js/60-sk-um-por-um-pc.js` | logica | -*- coding: utf-8 -*- | — |
| 14 | `app/css/app.css` | css/app.css | estilo | — | — |
| 15 | `app/index.html` | `js/65-app.js` | tela | SK Um por Um | app.css, manifest.json, favicon.ico, icon.svg |
| 16 | `index.html` | `js/70-inicio.js` | tela | SK-Um-por-Um-PC-16-12-C (1) — SK-Um-por-Um-PC-16-12-C (1) | manifest.json, favicon.ico, icon.svg, apple-touch-icon.png |

## 4. Montar passo a passo (cada bloco é um pedido pronto: 📋 Copiar → colar na IA)

### Passo 0 — combinar as regras com a IA

```text
Vamos recriar o app "SK Um por Um" como HTML MODULAR, que abre pelo index.html, sem servidor e sem nada da Replit.
Regras: (1) index.html chama os arquivos js/ na ordem, antes do </body>; (2) js/00-core.js cria window.APP com APP.registrar(modulo), APP.guardar(chave, valor) em IndexedDB/localStorage e APP.avisar(texto); (3) cada arquivo js/NN-nome.js cuida de UM assunto, começa com (function (APP) { e termina com })(window.APP); (4) js/99-app.js vem por último e monta a tela com os módulos registrados; (5) textos em português do Brasil.
Vou pedir UM arquivo por vez. Responda só com o arquivo completo, sem cortar nada. Primeiro: crie index.html, css/app.css e js/00-core.js.
```

### Passo 1 — `js/10-base.js` (era `app/js/00-base.js`, 42 linhas)

```text
Crie js/10-base.js. Ele faz: SK Um por Um — 00-base.js · o básico: estado, guardar no aparelho, avisos, baixar/copiar.
No app original ele tinha estas funções/partes: abrir.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 2 — `js/15-projeto.js` (era `app/js/10-projeto.js`, 98 linhas)

```text
Crie js/15-projeto.js. Ele faz: SK Um por Um — 10-projeto.js · 📁 importar o projeto (.zip, arquivos ou pasta) e ver todos os arquivos.
No app original ele tinha estas funções/partes: lerZip, importar, ghTok, b64txt, importarRepo, pega, ligarGH, grupo, desenhar.
Ele chamava estes endereços: https://raw.githubusercontent.com/. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 3 — `js/20-mapa.js` (era `app/js/20-mapa.js`, 85 linhas)

```text
Crie js/20-mapa.js. Ele faz: SK Um por Um — 20-mapa.js · 🧭 MAPEADOR: quem importa quem, a ORDEM para converter (primeiro os que não dependem de ninguém), os pacotes de fora e as rotas /api de cada arquivo.
No app original ele tinha estas funções/partes: dir, juntarCaminho, achar, resolver, aliasesDe, calcular, desenhar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 4 — `js/25-fatiar.js` (era `app/js/30-fatiar.js`, 21 linhas)

```text
Crie js/25-fatiar.js. Ele faz: SK Um por Um — 30-fatiar.js · ✂️ SECADOR: corta arquivo grande em partes (sem cortar no meio da linha) para a IA aguentar, e junta as respostas de volta.
No app original ele tinha estas funções/partes: fatiar.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 5 — `js/30-ia.js` (era `app/js/40-ia.js`, 95 linhas)

```text
Crie js/30-ia.js. Ele faz: SK Um por Um — 40-ia.js · 🤖 IA ECONÔMICA: você escolhe qual (chave fica só no aparelho). As REGRAS (o que vai escondido para a IA) ficam à vista e você muda. Nada mais vai junto.
No app original ele tinha estas funções/partes: cfg, salvarCfg, chamar, perguntar, listarModelos, desenhar.
Ele chamava estes endereços: /api/..., /proxy/ia. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 6 — `js/35-converter.js` (era `app/js/50-converter.js`, 125 linhas)

```text
Crie js/35-converter.js. Ele faz: SK Um por Um — 50-converter.js · 🔁 CONVERTER UM POR UM Escolhe o arquivo (na ordem do 🧭 Mapa) → a IA converte (inteiro, ou parte por parte se for grande) → você vê, muda, guarda. Sem chave? 📋 Copiar pedido → cole na Monica → 📥 Colar a resposta.
No app original ele tinha estas funções/partes: TAM, nomeSaida, assinatura, pedido, codigoDe, linhas, guardar, preparar, desenhar, pacote.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 7 — `js/40-previa.js` (era `app/js/60-previa.js`, 70 linhas)

```text
Crie js/40-previa.js. Ele faz: SK Um por Um — 60-previa.js · 👁 PRÉVIA: roda o projeto ORIGINAL, o CONVERTIDO ou SÓ UM arquivo, e junta embaixo os ERROS e as ROTAS /api que ele tentou chamar (é ali que estão as falhas).
No app original ele tinha estas funções/partes: conjunto, lista, achaIndex, espiar, rodar, pintarLista, desenhar, paginaMontada.
O original usava as bibliotecas react, react-dom: em HTML puro, use a versão de CDN (ou faça sem ela, se for simples).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 8 — `js/45-terminal.js` (era `app/js/70-terminal.js`, 118 linhas)

```text
Crie js/45-terminal.js. Ele faz: SK Um por Um — 70-terminal.js · ⌨️ TERMINAL para TESTAR o projeto (npm install, rodar, montar). Liga no Termux (celular) ou no SK Terminal do PC — os dois falam pelo endereço 127.0.0.1:7681.
No app original ele tinha estas funções/partes: tok, ligado, escrever, status, conectar, mandar, cmd, levarProjeto, desenhar, rodar, verificar, gerarExe.
Ele chamava estes endereços: /pc/verificar, /pc/preparar-exe. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 9 — `js/50-previa-viva.js` (era `app/js/previa-viva.js`, 128 linhas)

```text
Crie js/50-previa-viva.js. Ele faz: AI Studio — previa-viva.js (11/12-A) · 👁 PRÉVIA QUE RODA PROJETO MODULAR Pega TODOS os arquivos do projeto e monta UMA página que roda sozinha: - CSS (com imagens/fontes de dentro), scripts normais, na ordem do index; - módulos (import/export) que chamam outros módulos — inclusive .ts/.tsx/.jsx;.
No app original ele tinha estas funções/partes: ext, b64, carregarBabel, montar, dirDe, norm, achar, resolver, dataUri, cssCom, modulo, visita, aviso, bin.
Ele chamava estes endereços: dados/x.json. Em HTML, ligue cada um à função equivalente do módulo certo.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 10 — `js/55-sk-terminal.js` (era `sk_terminal.py`, 262 linhas)

```text
Crie js/55-sk-terminal.js. Ele faz: -*- coding: utf-8 -*-.
No app original ele tinha estas funções/partes: arg, codigo_atual, origem_ok, matar, Sessao, __init__, enviar_frame, mandar, ler_exato, ler_frame, curto, prompt, expandir, rodar, ler, trocar_linha, tecla, atender.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 11 — `js/60-sk-um-por-um-pc.js` (era `SK-Um-por-Um-PC.py`, 260 linhas)

```text
Crie js/60-sk-um-por-um-pc.js. Ele faz: -*- coding: utf-8 -*-.
No app original ele tinha estas funções/partes: privado, Tela, __init__, log_message, end_headers, _resp, _corpo, _origem_ok, _buscar, do_GET, do_HEAD, do_POST, _verificar, _preparar_exe, _gravar, _datajud, _pdpj, _ia.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 12 — `js/65-app.js` (era `app/index.html`, 64 linhas)

```text
Crie js/65-app.js. Ele faz: SK Um por Um.
No app original ele tinha estas funções/partes: desligar, rol.
Ele usa o que já foi criado em: js/10-base.js, js/15-projeto.js, js/20-mapa.js, js/25-fatiar.js, js/30-ia.js, js/35-converter.js, js/50-previa-viva.js, js/40-previa.js, js/45-terminal.js (pelo APP).
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 13 — `js/70-inicio.js` (era `index.html`, 83 linhas)

```text
Crie js/70-inicio.js. Ele faz: SK-Um-por-Um-PC-16-12-C (1) — SK-Um-por-Um-PC-16-12-C (1).
No app original ele tinha estas funções/partes: desligar, rol, rec, esc, card, show.
Registre com APP.registrar({ nome, icone, abrir }). Devolva só o arquivo completo.
```

### Passo 14 — `js/99-app.js` e conferir

```text
Crie js/99-app.js: ele olha APP.modulos e monta o menu/abas com um botão para cada módulo. Depois, me mande o index.html atualizado com todos os <script src="js/…"> na ordem certa: js/00-core.js, js/10-base.js, js/15-projeto.js, js/20-mapa.js, js/25-fatiar.js, js/30-ia.js, js/35-converter.js, js/40-previa.js, js/45-terminal.js, js/50-previa-viva.js, js/55-sk-terminal.js, js/60-sk-um-por-um-pc.js, js/65-app.js, js/70-inicio.js, js/99-app.js.
```

## 5. Conferir no final

- [ ] Abrir o index.html na prévia: aparece a tela sem erro (▤ console vazio)?
- [ ] Cada botão abre a sua parte?
- [ ] Fechar e abrir de novo: os dados continuam?
- [ ] Nada com "replit", "REPL_", "@workspace" no código (🏗️ Preparar confere).
- [ ] 📱 PWA → deixar instalável; 📦 APK ou 🖥️ .exe.
