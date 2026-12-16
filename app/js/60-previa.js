/* SK Um por Um — 60-previa.js · 👁 PRÉVIA: roda o projeto ORIGINAL, o CONVERTIDO ou SÓ UM arquivo,
   e junta embaixo os ERROS e as ROTAS /api que ele tentou chamar (é ali que estão as falhas). */
(function (U) {
  'use strict';
  let el, modo = 'convertido', soArq = '', erros = [], rotas = [];
  const enc = new TextEncoder();
  const ESPIA = '<script>(function(){var P=parent;function m(o){try{P.postMessage(o,"*")}catch(e){}}' +
    'addEventListener("error",function(e){m({upuErro:(e.message||"erro")+(e.filename?" ("+e.filename.split("/").pop()+":"+e.lineno+")":"")})});' +
    'addEventListener("unhandledrejection",function(e){m({upuErro:"promessa: "+((e.reason&&e.reason.message)||e.reason)})});' +
    'var F=window.fetch;window.fetch=function(u,o){var s=String(u&&u.url||u);if(/\\/api\\//.test(s))m({upuRota:((o&&o.method)||"GET").toUpperCase()+" "+s.replace(/^https?:\\/\\/[^/]+/,"")});return F.apply(this,arguments)};' +
    'var X=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(me,u){if(/\\/api\\//.test(String(u)))m({upuRota:String(me).toUpperCase()+" "+u});return X.apply(this,arguments)};' +
    'var CE=console.error;console.error=function(){m({upuErro:[].map.call(arguments,function(x){return x&&x.message||String(x)}).join(" ").slice(0,300)});return CE.apply(console,arguments)}})();<\/script>';
  function conjunto(comConvertidos) {
    const A = Object.assign({}, U.proj.arquivos);
    if (comConvertidos) for (const [k, c] of Object.entries(U.conv)) {
      delete A[k]; A[c.nome] = c.saida;
      const velho = k.split('/').pop(), novo = c.nome.split('/').pop();
      if (velho !== novo) for (const h of Object.keys(A)) if (/\.html?$/i.test(h)) A[h] = A[h].split(velho).join(novo);
    }
    return A;
  }
  const lista = (A) => Object.entries(A).map(([p, t]) => ({ p, u8: enc.encode(t) }));
  const achaIndex = (A) => ['index.html', 'client/index.html', 'public/index.html', 'src/index.html'].find((k) => A[k] != null) || Object.keys(A).find((k) => /(^|\/)index\.html?$/i.test(k));
  function espiar(html) { return /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => m + ESPIA) : ESPIA + html; }
  async function rodar() {
    erros = []; rotas = []; pintarLista();
    const fr = U.$('#pv-q', el), st = U.$('#pv-st', el);
    if (!Object.keys(U.proj.arquivos).length) { st.textContent = 'Importe um projeto primeiro.'; return; }
    let A, idx;
    if (modo === 'arquivo' && soArq) {
      A = conjunto(true); const c = U.conv[soArq], nome = c ? c.nome : soArq;
      if (/\.html?$/i.test(nome)) { fr.srcdoc = espiar(A[nome]); st.textContent = 'Mostrando ' + nome; return; }
      const rel = '../' + nome;
      A['__previa/index.html'] = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + Object.keys(A).filter((k) => /\.css$/i.test(k) && !k.startsWith('__')).slice(0, 6).map((k) => '<link rel="stylesheet" href="../' + k + '">').join('') + '</head><body><div id="root"></div><script type="module" src="./main.jsx"><\/script></body></html>';
      A['__previa/main.jsx'] = /\.(jsx|tsx)$/i.test(nome)
        ? 'import React from "react";\nimport { createRoot } from "react-dom/client";\nimport * as M from "' + rel + '";\nconst C = M.default || Object.values(M).find((x) => typeof x === "function");\ncreateRoot(document.getElementById("root")).render(C ? React.createElement(C) : React.createElement("pre", null, "Este arquivo não exporta um componente: " + Object.keys(M).join(", ")));\n'
        : 'import * as M from "' + rel + '";\nconst d = document.getElementById("root");\nconst f = M.default || Object.values(M).find((x) => typeof x === "function");\nif (typeof f === "function") { try { const r = f(d); if (r instanceof Node) d.appendChild(r); } catch (e) { d.textContent = "Erro: " + e.message; } } else d.textContent = "Exporta: " + Object.keys(M).join(", ");\n';
      idx = '__previa/index.html';
    } else { A = conjunto(modo === 'convertido'); idx = achaIndex(A); if (!idx) { st.textContent = 'Não achei o index.html do projeto.'; return; } }
    if (!window.AIS_previaViva) { st.textContent = 'O motor da prévia não carregou.'; return; }
    st.textContent = '⏳ montando (precisa de internet para o React e os pacotes)…';
    try { const r = await window.AIS_previaViva(lista(A), idx); fr.srcdoc = espiar(r.html); st.textContent = (modo === 'original' ? '📱 Original' : modo === 'convertido' ? '✨ Convertido (' + Object.keys(U.conv).length + ' arquivos trocados)' : '📄 Só ' + soArq) + (r.avisos && r.avisos.length ? ' · ' + r.avisos.slice(0, 3).join(' · ') : ''); }
    catch (e) { st.textContent = '❌ ' + e.message; }
  }
  function pintarLista() {
    const l = U.$('#pv-lista', el); if (!l) return;
    const rs = [...new Set(rotas)], es = [...new Set(erros)];
    l.innerHTML = (es.length ? '<h3>❌ Erros (' + es.length + ')</h3><pre class="cod">' + U.esc(es.join('\n')) + '</pre>' : '<div class="m">Sem erro até agora.</div>') +
      (rs.length ? '<h3>🔌 Rotas /api que ele tentou chamar (' + rs.length + ')</h3><div class="m">Essas precisam virar código local (src/api-local.js):</div><pre class="cod">' + U.esc(rs.join('\n')) + '</pre>' : '') +
      (es.length || rs.length ? '<button class="bt" id="pv-copiar">📋 Copiar erros e rotas para a IA</button>' : '');
    const b = U.$('#pv-copiar', el); if (b) b.onclick = async () => U.aviso((await U.copiar('Na prévia do projeto deram estes problemas. Corrija mostrando o arquivo inteiro corrigido:\n\nERROS:\n' + es.join('\n') + '\n\nROTAS /api chamadas:\n' + rs.join('\n'))) ? '📋 Copiado.' : 'Não deixou copiar.');
  }
  addEventListener('message', (e) => { const d = e.data || {}; if (d.upuErro) { erros.push(String(d.upuErro)); pintarLista(); } if (d.upuRota) { rotas.push(String(d.upuRota)); pintarLista(); } });
  function desenhar() {
    el.innerHTML = '<div class="c"><h2>👁 Prévia</h2><div class="lin">' +
      '<label><input type="radio" name="pv" value="original"' + (modo === 'original' ? ' checked' : '') + '> 📱 Original</label>' +
      '<label><input type="radio" name="pv" value="convertido"' + (modo === 'convertido' ? ' checked' : '') + '> ✨ Com os convertidos</label>' +
      (soArq ? '<label><input type="radio" name="pv" value="arquivo"' + (modo === 'arquivo' ? ' checked' : '') + '> 📄 Só ' + U.esc(soArq.split('/').pop()) + '</label>' : '') +
      '<button class="bt f" id="pv-ir">▶ Rodar</button></div><div id="pv-st" class="m" style="margin:6px 0"></div>' +
      '<iframe id="pv-q" class="prev" title="Prévia"></iframe><div id="pv-lista"></div></div>';
    U.$$('[name=pv]', el).forEach((r) => (r.onchange = () => { modo = r.value; }));
    U.$('#pv-ir', el).onclick = rodar; pintarLista();
  }
  async function paginaMontada(comConv) {
    const A = conjunto(comConv), idx = achaIndex(A); if (!idx) throw new Error('não achei o index.html do projeto');
    const r = await window.AIS_previaViva(lista(A), idx); return r.html;
  }
  U.previa = { conjunto, achaIndex, paginaMontada, montar(e) { el = e; desenhar(); U.on('previa-arquivo', (k) => { soArq = k; modo = 'arquivo'; desenhar(); rodar(); }); }, desenhar, rodar };
})(window.U);
