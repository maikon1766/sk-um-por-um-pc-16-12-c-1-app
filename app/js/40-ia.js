/* SK Um por Um — 40-ia.js · 🤖 IA ECONÔMICA: você escolhe qual (chave fica só no aparelho).
   As REGRAS (o que vai escondido para a IA) ficam à vista e você muda. Nada mais vai junto. */
(function (U) {
  'use strict';
  const PROV = {
    groq: { nome: 'Groq (grátis)', base: 'https://api.groq.com/openai/v1', modelo: 'llama-3.3-70b-versatile', tipo: 'openai' },
    gemini: { nome: 'Google Gemini (tem grátis)', base: 'https://generativelanguage.googleapis.com/v1beta', modelo: 'gemini-2.5-flash', tipo: 'gemini' },
    openrouter: { nome: 'OpenRouter', base: 'https://openrouter.ai/api/v1', modelo: 'deepseek/deepseek-chat', tipo: 'openai' },
    deepseek: { nome: 'DeepSeek (barato)', base: 'https://api.deepseek.com/v1', modelo: 'deepseek-chat', tipo: 'openai' },
    anthropic: { nome: 'Claude (Anthropic)', base: 'https://api.anthropic.com/v1', modelo: 'claude-haiku-5-5', tipo: 'anthropic' },
    openai: { nome: 'OpenAI (GPT)', base: 'https://api.openai.com/v1', modelo: 'gpt-4o-mini', tipo: 'openai' },
    monica: { nome: 'Monica (API)', base: 'https://openapi.monica.im/v1', modelo: 'gpt-4o', tipo: 'openai' },
    ollama: { nome: 'Ollama (no PC, grátis, sem chave)', base: 'http://127.0.0.1:11434/v1', modelo: 'llama3.2', tipo: 'openai', semChave: true }
  };
  const REGRAS_PADRAO =
    'Você é um programador cuidadoso que converte projetos da Replit (React + TypeScript + servidor Express) em app que roda SEM servidor, no navegador, arquivo por arquivo.\n' +
    'Regras:\n' +
    '- Converta SÓ o arquivo (ou a parte) que eu mandar. Devolva o arquivo INTEIRO convertido num único bloco ```, sem cortar.\n' +
    '- Mantenha o MESMO visual e o mesmo comportamento (mesmos textos, classes, cores, lugares).\n' +
    '- Tire o TypeScript (tipos, interfaces, "as", genéricos). Imports com "@/" viram caminho relativo.\n' +
    '- Chamadas ao servidor (fetch("/api/..."), apiRequest, useQuery com "/api/...") viram chamadas à função api(rota, opções) importada de "src/api-local.js" (ela responde no próprio aparelho). Liste no fim, fora do bloco, as rotas usadas: ROTAS: GET /api/x, POST /api/y.\n' +
    '- Nada de Replit (plugins, variáveis REPLIT_*). Não invente funções que não existem: se precisar de algo que não veio, diga numa linha FALTA: o que falta.\n' +
    '- Responda em português do Brasil, curto, fora do bloco de código.';
  const K = 'upu-ia';
  const cfg = () => { try { return Object.assign({ prov: 'groq', chaves: {}, modelos: {}, regras: REGRAS_PADRAO }, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) { return { prov: 'groq', chaves: {}, modelos: {}, regras: REGRAS_PADRAO }; } };
  const salvarCfg = (c) => { try { localStorage.setItem(K, JSON.stringify(c)); } catch (e) {} };
  let gasto = 0;
  // no programa do PC, as IAs passam pela ponte (/proxy/ia): a Monica e as outras que o navegador bloqueia funcionam
  const chamar = (url, init) => (U.noPC && /^https:/.test(url) && !/generativelanguage/.test(url)) ? fetch('/proxy/ia', Object.assign({}, init, { headers: Object.assign({}, init.headers || {}, { 'x-destino': url }) })) : fetch(url, init); // letras mandadas nesta sessão

  async function perguntar(msgs, opt) {
    opt = opt || {};
    const c = cfg(), P = PROV[c.prov] || PROV.groq, chave = (c.chaves[c.prov] || '').trim(), modelo = (c.modelos[c.prov] || P.modelo).trim();
    if (!chave && !P.semChave) throw new Error('Ponha a chave da ' + P.nome + ' na aba 🤖 IA (ou use 📋 Copiar pedido e cole na IA que você quiser).');
    const sys = opt.semRegras ? '' : (c.regras || '');
    gasto += (sys + msgs.map((m) => m.content).join('')).length;
    let r, j;
    if (P.tipo === 'gemini') {
      r = await fetch(P.base + '/models/' + encodeURIComponent(modelo) + ':generateContent?key=' + encodeURIComponent(chave), { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: opt.signal,
        body: JSON.stringify({ systemInstruction: sys ? { parts: [{ text: sys }] } : undefined, contents: msgs.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: 16000 } }) });
      j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || 'Gemini respondeu ' + r.status);
      return ((j.candidates || [])[0] || {}).content ? j.candidates[0].content.parts.map((p) => p.text || '').join('') : '';
    }
    if (P.tipo === 'anthropic') {
      r = await chamar(P.base + '/messages', { method: 'POST', signal: opt.signal, headers: { 'Content-Type': 'application/json', 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
        body: JSON.stringify({ model: modelo, max_tokens: 16000, system: sys || undefined, messages: msgs }) });
      j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error((j.error && j.error.message) || 'Claude respondeu ' + r.status);
      return (j.content || []).map((x) => x.text || '').join('');
    }
    r = await chamar(P.base + '/chat/completions', { method: 'POST', signal: opt.signal, headers: Object.assign({ 'Content-Type': 'application/json' }, chave ? { Authorization: 'Bearer ' + chave } : {}),
      body: JSON.stringify({ model: modelo, messages: (sys ? [{ role: 'system', content: sys }] : []).concat(msgs) }) }).catch((e) => { throw new Error(c.prov === 'monica' ? (U.noPC ? 'A Monica não respondeu: ' + e.message : 'A Monica não deixa o navegador chamar direto: abra pelo programa do PC (SK-Um-por-Um-PC.py) ou use 📋 Copiar pedido e cole no app da Monica.') : 'Sem conexão com a IA: ' + e.message); });
    j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || j.erro || P.nome + ' respondeu ' + r.status);
    return ((j.choices || [])[0] || {}).message ? j.choices[0].message.content || '' : '';
  }
  async function listarModelos() {
    const c = cfg(), P = PROV[c.prov], chave = (c.chaves[c.prov] || '').trim();
    if (P.tipo === 'gemini') { const r = await fetch(P.base + '/models?key=' + encodeURIComponent(chave)); const j = await r.json(); return (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => m.name.replace('models/', '')); }
    if (P.tipo === 'anthropic') { const r = await fetch(P.base + '/models', { headers: { 'x-api-key': chave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } }); const j = await r.json(); return (j.data || []).map((m) => m.id); }
    const r = await fetch(P.base + '/models', { headers: chave ? { Authorization: 'Bearer ' + chave } : {} }); const j = await r.json(); return (j.data || j.models || []).map((m) => m.id || m.name).filter(Boolean).sort();
  }

  // 🤖 aba IA: escolher, chave, modelo, regras e um chat simples (para pedir mudanças)
  let el, conversa = [];
  function desenhar() {
    const c = cfg(), P = PROV[c.prov] || PROV.groq;
    el.innerHTML = '<div class="c"><h2>🤖 IA econômica</h2>' +
      '<div class="lin"><label>Qual IA <select id="ia-prov">' + Object.keys(PROV).map((k) => '<option value="' + k + '"' + (k === c.prov ? ' selected' : '') + '>' + PROV[k].nome + '</option>').join('') + '</select></label></div>' +
      (P.semChave ? '<p class="m">Sem chave: só precisa do Ollama ligado no computador.</p>' : '<div class="lin" style="margin-top:8px"><input id="ia-chave" type="password" placeholder="chave da ' + U.esc(P.nome) + ' (fica só neste aparelho)" autocomplete="off" style="flex:1;min-width:200px" value="' + U.esc(c.chaves[c.prov] || '') + '"><button class="bt" id="ia-salvar">💾 Guardar</button></div>') +
      '<div class="lin" style="margin-top:8px"><input id="ia-modelo" list="ia-lista" placeholder="' + U.esc(P.modelo) + '" value="' + U.esc(c.modelos[c.prov] || '') + '" style="flex:1;min-width:180px"><datalist id="ia-lista"></datalist><button class="bt" id="ia-modelos">🔄 Buscar modelos</button></div>' +
      '<p class="m">Modelo vazio = ' + U.esc(P.modelo) + '. Nesta sessão já foram ~' + Math.round(gasto / 4).toLocaleString('pt-BR') + ' tokens mandados.</p>' +
      '<details><summary><b>📜 Regras (o que vai junto para a IA — só isto)</b></summary><textarea id="ia-regras" style="min-height:200px">' + U.esc(c.regras) + '</textarea><div class="lin"><button class="bt" id="ia-regras-ok">💾 Guardar regras</button><button class="bt" id="ia-regras-volta">↩ Voltar às regras de fábrica</button></div></details></div>' +
      '<div class="c"><h2>💬 Conversar</h2><div class="m">Para pedir uma mudança no projeto ("mude a cor do botão", "explique este erro"). Para converter arquivo, use 🔁 Converter.</div><div id="ia-log"></div>' +
      '<textarea id="ia-in" placeholder="Escreva (ou dite) o pedido"></textarea><div class="lin"><button class="bt f" id="ia-env">➤ Mandar</button><button class="bt" id="ia-lim">🧽 Limpar conversa</button></div></div>';
    const $ = (s) => U.$(s, el), pinta = () => { $('#ia-log').innerHTML = conversa.map((m) => '<div class="msg ' + (m.role === 'user' ? 'eu' : 'ia') + '">' + U.esc(m.content) + '</div>').join(''); };
    pinta();
    $('#ia-prov').onchange = (e) => { const c2 = cfg(); c2.prov = e.target.value; salvarCfg(c2); desenhar(); };
    const s = $('#ia-salvar'); if (s) s.onclick = () => { const c2 = cfg(); c2.chaves[c2.prov] = $('#ia-chave').value.trim(); c2.modelos[c2.prov] = $('#ia-modelo').value.trim(); salvarCfg(c2); U.aviso('💾 Guardado neste aparelho.', 'ok'); };
    $('#ia-modelo').onchange = () => { const c2 = cfg(); c2.modelos[c2.prov] = $('#ia-modelo').value.trim(); salvarCfg(c2); };
    $('#ia-modelos').onclick = async () => { const ch = $('#ia-chave'); if (ch) { const c2 = cfg(); c2.chaves[c2.prov] = ch.value.trim(); salvarCfg(c2); } try { const l = await listarModelos(); $('#ia-lista').innerHTML = l.map((m) => '<option value="' + U.esc(m) + '">').join(''); U.aviso(l.length + ' modelo(s): toque no campo do modelo para escolher.', 'ok'); } catch (e) { U.aviso('Não consegui buscar: ' + e.message, 'ruim'); } };
    $('#ia-regras-ok').onclick = () => { const c2 = cfg(); c2.regras = $('#ia-regras').value; salvarCfg(c2); U.aviso('📜 Regras guardadas.', 'ok'); };
    $('#ia-regras-volta').onclick = () => { if (!confirm('Voltar às regras de fábrica?')) return; const c2 = cfg(); c2.regras = REGRAS_PADRAO; salvarCfg(c2); desenhar(); };
    $('#ia-lim').onclick = () => { conversa = []; pinta(); };
    $('#ia-env').onclick = async () => {
      const t = $('#ia-in').value.trim(); if (!t) return; $('#ia-in').value = ''; conversa.push({ role: 'user', content: t }); pinta();
      const b = $('#ia-env'); b.disabled = true;
      try { conversa.push({ role: 'assistant', content: await perguntar(conversa.slice(-8)) }); } catch (e) { conversa.push({ role: 'assistant', content: '❌ ' + e.message }); }
      b.disabled = false; pinta();
    };
  }
  U.ia = { montar(e) { el = e; desenhar(); }, perguntar, cfg, PROV, REGRAS_PADRAO };
})(window.U);
