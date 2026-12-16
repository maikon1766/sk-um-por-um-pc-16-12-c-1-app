# 📋 Plano do projeto: SK-Um-por-Um-PC-16-12-C (1)

_Gerado em 16/12/2026, 17:55:03 — sem IA, lendo os arquivos._

## 📊 Visão geral
| Item | Valor |
|---|---|
| Arquivos | 16 |
| Linhas | 1.448 |
| Telas/páginas | 1 |
| Rotas do backend | 0 |
| Chamadas do app | 4 |
| Tabelas do banco | 0 |
| Variáveis de ambiente | 0 |

**Linguagens:** JavaScript (10), Python (2), CSS (1), HTML (1), Markdown (1), Outros (1)

## 💡 O que fazer (em ordem)
1. 🧹 Tirar a Replit de 2 arquivo(s) (🏗️ Preparar → Fazer tudo)
2. 🔌 O app chama 1 endereço(s) que o backend deste projeto NÃO tem — veja "O que falta no backend"
3. 📝 Criar um README.md explicando como rodar
4. 🚫 Criar .gitignore (não mandar node_modules ao GitHub)

## 🚀 Por onde começa
- `app/index.html`

## 📱 Telas e páginas
| Endereço | Arquivo |
|---|---|
| `app/index.html` | app/index.html |

## 🖥️ Rotas do backend
_Nenhum encontrado._

## 📡 O que o app pede ao servidor
| Método | Endereço | Onde |
|---|---|---|
| GET | `/api/...` | app/js/40-ia.js |
| GET | `/proxy/ia` | app/js/40-ia.js |
| GET | `/pc/verificar` | app/js/70-terminal.js |
| POST | `/pc/preparar-exe` | app/js/70-terminal.js |

## 🔌 O que falta no backend
O app chama estes endereços, mas **nenhuma rota deste projeto responde**. Ou o backend ficou na Replit, ou está em outro projeto. Para recriar, cada linha vira uma rota:

| Método | Endereço | Quem chama |
|---|---|---|
| GET | `/api/...` | app/js/40-ia.js |

## 🗄️ Banco de dados
_Nenhuma tabela encontrada._

## 🔐 Variáveis de ambiente (configurar no servidor)
_Nenhuma._

## 🤖 IA usada
- api.groq.com
- generativelanguage.googleapis.com
- openrouter.ai
- api.anthropic.com
- api.openai.com

## 🌐 Serviços de fora que ele acessa
- api-publica.datajud.cnj.jus.br
- api.anthropic.com
- api.deepseek.com
- api.github.com
- api.groq.com
- api.openai.com
- cdn.jsdelivr.net
- cdn.tailwindcss.com
- esm.sh
- generativelanguage.googleapis.com
- openapi.monica.im
- openrouter.ai
- raw.githubusercontent.com

## 🧹 Arquivos com coisa da Replit
- app/js/10-projeto.js
- app/js/40-ia.js

## 🔁 Roteiro para recriar fora da Replit
1. Importar o projeto no Mini SK e tocar em 🏗️ Preparar → ✅ Fazer tudo (tira a Replit, cria os arquivos que faltam).
2. Backend: escolher onde ele vai ficar ligado (Render/Railway grátis) — ou pedir à IA para transformar as rotas em funções do Netlify/Vercel, usando a tabela "O que falta no backend".
3. Testar a prévia; se der erro, 🤖 Mandar os erros para a IA.
4. App: 📲 Instalável (PWA), 📦 APK ou 🖥️ Desktop (.exe) pelo 🏗️ Preparar.

## 🌳 Árvore de arquivos
```
├─ 📁 app/
│  ├─ 📁 css/
│  │  └─ app.css
│  ├─ 📁 js/
│  │  ├─ 00-base.js
│  │  ├─ 10-projeto.js
│  │  ├─ 20-mapa.js
│  │  ├─ 30-fatiar.js
│  │  ├─ 40-ia.js
│  │  ├─ 50-converter.js
│  │  ├─ 60-previa.js
│  │  ├─ 70-terminal.js
│  │  ├─ 99-app.js
│  │  └─ previa-viva.js
│  ├─ index.html
│  └─ LEIA-ME.md
├─ LEIA-ME.txt
├─ sk_terminal.py
└─ SK-Um-por-Um-PC.py
```
