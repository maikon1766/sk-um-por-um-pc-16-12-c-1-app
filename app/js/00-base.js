/* SK Um por Um — 00-base.js · o básico: estado, guardar no aparelho, avisos, baixar/copiar. */
(function (G) {
  'use strict';
  const U = (G.U = {});
  U.versao = '16/12-C';
  // 💻 aberto pelo programa do PC (SK-Um-por-Um-PC.py): terminal e ponte das IAs já vêm ligados
  U.noPC = location.hostname === '127.0.0.1' && location.port === '7730';
  try { const m = /skterm=([\w-]+)/i.exec(location.search); if (m) localStorage.setItem('sk_term_token', m[1].toUpperCase()); } catch (e) {}
  U.$ = (s, r) => (r || document).querySelector(s);
  U.$$ = (s, r) => [...(r || document).querySelectorAll(s)];
  U.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ouv = {};
  U.on = (n, f) => (ouv[n] = ouv[n] || []).push(f);
  U.emit = (n, d) => (ouv[n] || []).forEach((f) => { try { f(d); } catch (e) { console.error(e); } });
  let tAviso = 0;
  U.aviso = (t, tipo, ms) => { const a = U.$('#aviso'); a.textContent = t; a.className = tipo || ''; a.style.display = 'block'; clearTimeout(tAviso); tAviso = setTimeout(() => (a.style.display = 'none'), ms || 3500); };
  U.tam = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';

  // 💾 guarda no aparelho (IndexedDB): o projeto, as conversões e a conversa continuam depois
  let dbp = null;
  function abrir() { if (!dbp) dbp = new Promise((ok, no) => { const r = indexedDB.open('sk-um-por-um', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); return dbp; }
  U.guardar = async (k, v) => { const d = await abrir(); return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); };
  U.ler = async (k) => { const d = await abrir(); return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };

  // estado: projeto {nome, arquivos:{caminho:texto}} · conv {caminho:{saida, nome, quando, modelo}}
  U.proj = { nome: '', arquivos: {} };
  U.conv = {};
  let tg = 0;
  U.salvar = () => { clearTimeout(tg); tg = setTimeout(() => { U.guardar('proj', U.proj).catch(() => {}); U.guardar('conv', U.conv).catch(() => {}); }, 300); };
  U.carregar = async () => { try { const p = await U.ler('proj'); if (p && p.arquivos) U.proj = p; const c = await U.ler('conv'); if (c) U.conv = c; } catch (e) {} };

  U.copiar = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} a.remove(); return ok; } };
  U.baixar = (nome, dados, tipo) => { const b = dados instanceof Blob ? dados : new Blob([dados], { type: tipo || 'text/plain;charset=utf-8' }); const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); };
  U.compartilhar = async (nome, dados, tipo) => {
    const f = new File([dados], nome, { type: tipo || 'application/octet-stream' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nome }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    U.baixar(nome, f);
  };
  U.ext = (c) => ((/\.([^./]+)$/.exec(c) || [])[1] || '').toLowerCase();
  U.ehCodigo = (c) => /^(tsx|ts|jsx|js|mjs|cjs|vue|svelte|css|scss|html|htm|json|md|py)$/.test(U.ext(c));
})(window);
