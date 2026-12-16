/* SK Um por Um — 20-mapa.js · 🧭 MAPEADOR: quem importa quem, a ORDEM para converter
   (primeiro os que não dependem de ninguém), os pacotes de fora e as rotas /api de cada arquivo. */
(function (U) {
  'use strict';
  let el, ultimo = null;
  const EXTS = ['', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.css', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];
  const dir = (c) => c.includes('/') ? c.slice(0, c.lastIndexOf('/')) : '';
  function juntarCaminho(base, rel) {
    const p = (base ? base.split('/') : []).concat(rel.split('/')), o = [];
    for (const x of p) { if (!x || x === '.') continue; if (x === '..') o.pop(); else o.push(x); }
    return o.join('/');
  }
  function achar(cand, arq) { for (const e of EXTS) if (arq[cand + e] != null) return cand + e; return null; }
  function resolver(de, alvo, arq, aliases) {
    if (/^(https?:|data:|\/\/)/.test(alvo)) return { fora: alvo };
    if (alvo.startsWith('.')) return { local: achar(juntarCaminho(dir(de), alvo), arq) };
    if (alvo.startsWith('/')) return { local: achar(alvo.slice(1), arq) || achar('client/public' + alvo, arq) || achar('public' + alvo, arq) };
    for (const [pre, pasta] of aliases) if (alvo === pre || alvo.startsWith(pre + '/')) return { local: achar(juntarCaminho(pasta, alvo.slice(pre.length + 1)), arq) };
    return { pacote: alvo.startsWith('@') ? alvo.split('/').slice(0, 2).join('/') : alvo.split('/')[0] };
  }
  function aliasesDe(arq) {
    const l = [];
    const base = arq['client/src/main.tsx'] != null || Object.keys(arq).some((k) => k.startsWith('client/src/')) ? 'client/src' : 'src';
    l.push(['@', base], ['~', base]);
    if (Object.keys(arq).some((k) => k.startsWith('shared/'))) l.push(['@shared', 'shared']);
    if (Object.keys(arq).some((k) => k.startsWith('attached_assets/'))) l.push(['@assets', 'attached_assets']);
    // tsconfig paths
    try { const t = JSON.parse((arq['tsconfig.json'] || '{}').replace(/\/\/.*$/gm, '').replace(/,\s*([}\]])/g, '$1')); const ps = (t.compilerOptions || {}).paths || {}; for (const k of Object.keys(ps)) { const pre = k.replace(/\/\*$/, ''), alvo = String(ps[k][0] || '').replace(/\/\*$/, '').replace(/^\.\//, ''); if (pre && alvo) l.unshift([pre, alvo]); } } catch (e) {}
    return l.sort((a, b) => b[0].length - a[0].length);
  }
  const RX = [/\bimport\s+(?:[^'"`;]*?\sfrom\s*)?['"]([^'"]+)['"]/g, /\bexport\s+[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g, /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g, /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g, /@import\s+(?:url\()?['"]?([^'")\s;]+)/g, /<script[^>]+src=["']([^"']+)["']/g, /<link[^>]+href=["']([^"']+\.css)["']/g];
  const ROTA = /[`'"](\/api\/[A-Za-z0-9_\-/.${}:]*)/g;
  function calcular() {
    const arq = U.proj.arquivos, ks = Object.keys(arq).filter((k) => /\.(tsx?|jsx?|mjs|cjs|vue|svelte|css|scss|html?)$/i.test(k)), aliases = aliasesDe(arq);
    const deps = {}, pacotes = {}, rotas = {}, usadoPor = {}, todos = {};
    for (const k of ks) {
      const t = arq[k] || '', d = new Set(), p = new Set();
      for (const r of RX) for (const m of t.matchAll(r)) { const x = resolver(k, m[1], arq, aliases); if (x.local && x.local !== k) d.add(x.local); else if (x.pacote) { p.add(x.pacote); todos[x.pacote] = (todos[x.pacote] || 0) + 1; } }
      deps[k] = [...d]; pacotes[k] = [...p]; rotas[k] = [...new Set([...t.matchAll(ROTA)].map((m) => m[1].replace(/\$\{[^}]*\}/g, ':id').replace(/\/+$/, '')))];
      d.forEach((x) => (usadoPor[x] = usadoPor[x] || []).push(k));
    }
    // ordem: primeiro quem não depende de ninguém (folhas), por último quem junta tudo (main, App)
    const ordem = [], feito = new Set(), resto = new Set(ks);
    while (resto.size) {
      const prontos = [...resto].filter((k) => (deps[k] || []).every((x) => feito.has(x) || !resto.has(x))).sort();
      const pega = prontos.length ? prontos : [[...resto].sort((a, b) => (deps[a] || []).filter((x) => resto.has(x)).length - (deps[b] || []).filter((x) => resto.has(x)).length)[0]]; // ciclo: o que depende menos
      for (const k of pega) { ordem.push(k); feito.add(k); resto.delete(k); }
    }
    const ordemTudo = ordem.slice(); ordem.splice(0, ordem.length, ...ordemTudo.filter((k) => !/\.(html?|css|scss)$/i.test(k))); // HTML e CSS não precisam converter
    const entrada = ks.filter((k) => /(^|\/)(main|index)\.(tsx|jsx|ts|js)$/.test(k) && !(usadoPor[k] || []).length);
    ultimo = { ordem, deps, pacotes, rotas, usadoPor, todos, entrada, aliases };
    return ultimo;
  }
  function md(m) {
    let t = '# 🧭 Mapa do projeto "' + (U.proj.nome || '') + '"\n\nOrdem para converter (primeiro quem não depende de ninguém):\n\n';
    m.ordem.forEach((k, i) => { t += (i + 1) + '. `' + k + '`' + (m.deps[k].length ? ' — usa: ' + m.deps[k].map((x) => '`' + x + '`').join(', ') : '') + (m.rotas[k].length ? ' — rotas: ' + m.rotas[k].join(', ') : '') + (U.conv[k] ? ' ✅' : '') + '\n'; });
    t += '\nPacotes de fora: ' + Object.keys(m.todos).sort().map((p) => p + ' (' + m.todos[p] + ')').join(', ') + '\n';
    const r = new Set(); Object.values(m.rotas).forEach((l) => l.forEach((x) => r.add(x)));
    if (r.size) t += '\nRotas /api que as telas chamam (' + r.size + '):\n' + [...r].sort().map((x) => '- ' + x).join('\n') + '\n';
    return t;
  }
  function desenhar() {
    const n = Object.keys(U.proj.arquivos).length;
    if (!n) { el.innerHTML = '<div class="c"><h2>🧭 Mapa</h2><p class="m">Importe um projeto em 📁 Projeto.</p></div>'; return; }
    const m = calcular(), feitos = m.ordem.filter((k) => U.conv[k]).length;
    const r = new Set(); Object.values(m.rotas).forEach((l) => l.forEach((x) => r.add(x)));
    el.innerHTML = '<div class="c"><h2>🧭 Mapa: quem usa quem</h2>' +
      '<div class="m">' + m.ordem.length + ' arquivos de código · ' + Object.keys(m.todos).length + ' pacotes de fora · ' + r.size + ' rotas /api · <b>' + feitos + ' de ' + m.ordem.length + ' convertidos</b>' + (m.entrada.length ? ' · entrada: <code>' + U.esc(m.entrada.join(', ')) + '</code>' : '') + '</div>' +
      '<p class="m">Converta <b>na ordem de cima para baixo</b>: os primeiros não dependem de ninguém; quando chegar num arquivo, os que ele usa já estão prontos.</p>' +
      '<div class="lin"><button class="bt f" id="mp-prox">▶ Próximo que falta converter</button><button class="bt" id="mp-copiar">📋 Copiar o mapa</button><button class="bt" id="mp-share">📤 Mandar o mapa</button></div></div>' +
      '<div class="c"><div class="lista">' + m.ordem.map((k, i) => '<div class="it" data-k="' + U.esc(k) + '"><span class="tag">' + (i + 1) + '</span><code>' + U.esc(k) + '</code>' +
        (m.deps[k].length ? '<span class="tag" title="' + U.esc(m.deps[k].join('\n')) + '">usa ' + m.deps[k].length + '</span>' : '<span class="tag ok">sozinho</span>') +
        ((m.usadoPor[k] || []).length ? '<span class="tag">usado por ' + m.usadoPor[k].length + '</span>' : '') +
        (m.rotas[k].length ? '<span class="tag av">' + m.rotas[k].length + ' rota(s)</span>' : '') +
        (U.conv[k] ? '<span class="tag ok">✅</span>' : '') + '</div>').join('') + '</div>' +
      '<h3>📦 Pacotes de fora</h3><div class="m">' + (Object.keys(m.todos).sort().map((p) => U.esc(p) + ' (' + m.todos[p] + ')').join(' · ') || 'nenhum') + '</div>' +
      (r.size ? '<h3>🔌 Rotas /api (' + r.size + ')</h3><div class="m">' + [...r].sort().map((x) => '<code>' + U.esc(x) + '</code>').join(' · ') + '</div>' : '') + '</div>';
    U.$('#mp-prox', el).onclick = () => { const k = m.ordem.find((x) => !U.conv[x]); if (!k) return U.aviso('🎉 Todos convertidos! Vá em 👁 Prévia ou baixe o pacote em 🔁 Converter.', 'ok'); U.emit('escolher', k); U.abrirAba('converter'); };
    U.$('#mp-copiar', el).onclick = async () => U.aviso((await U.copiar(md(m))) ? '📋 Mapa copiado.' : 'Não deixou copiar: use 📤.');
    U.$('#mp-share', el).onclick = () => U.compartilhar('mapa-' + (U.proj.nome || 'projeto') + '.md', md(m), 'text/markdown');
    el.onclick = (e) => { const it = e.target.closest('[data-k]'); if (!it) return; U.emit('escolher', it.dataset.k); U.abrirAba('converter'); };
  }
  U.mapa = { montar(e) { el = e; desenhar(); U.on('projeto', desenhar); U.on('convertido', desenhar); }, desenhar, calcular, md, get ultimo() { return ultimo || calcular(); } };
})(window.U);
