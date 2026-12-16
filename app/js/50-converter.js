/* SK Um por Um — 50-converter.js · 🔁 CONVERTER UM POR UM
   Escolhe o arquivo (na ordem do 🧭 Mapa) → a IA converte (inteiro, ou parte por parte se for grande)
   → você vê, muda, guarda. Sem chave? 📋 Copiar pedido → cole na Monica → 📥 Colar a resposta. */
(function (U) {
  'use strict';
  let el, atual = '', alvo = 'react', partes = [], parteI = 0, parando = null;
  const TAM = () => +(localStorage.getItem('upu-tam') || 12000);
  function nomeSaida(k) {
    if (alvo === 'react') return k.replace(/\.tsx$/i, '.jsx').replace(/\.ts$/i, '.js');
    return k.replace(/\.(tsx|jsx|ts)$/i, '.js');
  }
  const ALVOS = {
    react: 'JavaScript com React (JSX), SEM TypeScript — mantém o visual igualzinho. A prévia monta isso no navegador.',
    puro: 'HTML + JavaScript PURO, SEM React e sem TypeScript: o componente vira uma função que cria os elementos na tela (document.createElement / innerHTML) e liga os eventos. Mesmo visual (mesmas classes CSS).'
  };
  function assinatura(t) { return (t.match(/^\s*export\s+(default\s+)?(async\s+)?(function|const|class|let)?\s*\w*[^\n{=]*/gm) || []).slice(0, 12).join('\n'); }
  function pedido(k, i, n, extra) {
    const m = U.mapa.ultimo, deps = (m.deps[k] || []), rotas = (m.rotas[k] || []);
    let t = 'CONVERTA O ARQUIVO: ' + k + (n > 1 ? '  (PARTE ' + (i + 1) + ' DE ' + n + ')' : '') + '\n' +
      'Vai virar: ' + nomeSaida(k) + '\nAlvo: ' + ALVOS[alvo] + '\n';
    if (deps.length) t += '\nEle usa estes arquivos do projeto:\n' + deps.map((d) => '- ' + d + (U.conv[d] ? ' → já convertido como ' + U.conv[d].nome + (assinatura(U.conv[d].saida) ? '\n  exporta:\n  ' + assinatura(U.conv[d].saida).replace(/\n/g, '\n  ') : '') : '')).join('\n') + '\n';
    if (rotas.length) t += '\nRotas /api que ele chama: ' + rotas.join(', ') + '\n';
    if (n > 1) t += '\nATENÇÃO: o arquivo é grande e foi cortado. Converta SÓ esta parte, continuando de onde a anterior parou. Não repita nada das outras partes. Devolva só o código desta parte num bloco.\n';
    if (extra) t += '\nPEDIDO A MAIS: ' + extra + '\n';
    return t + '\n```' + (U.ext(k) || 'txt') + '\n' + partes[i] + '\n```';
  }
  function codigoDe(resp) {
    const blocos = [...String(resp).matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
    if (!blocos.length) return String(resp).trim();
    return blocos.sort((a, b) => b.length - a.length)[0].replace(/\n$/, '');
  }
  const linhas = (resp, rot) => { const m = new RegExp('^\\s*' + rot + ':\\s*(.+)$', 'gim'); return [...String(resp).matchAll(m)].map((x) => x[1].trim()); };
  function guardar(k, saidaPartes, resp, modelo) {
    const r = U.conv[k] || {};
    U.conv[k] = { nome: nomeSaida(k), saida: saidaPartes.join('\n'), partes: saidaPartes, quando: Date.now(), modelo: modelo || r.modelo || 'colado', alvo,
      rotas: [...new Set((r.rotas || []).concat(linhas(resp, 'ROTAS').join(',').split(/,\s*/).filter(Boolean)))], falta: [...new Set((r.falta || []).concat(linhas(resp, 'FALTA')))] };
    U.salvar(); U.emit('convertido', k);
  }
  function preparar(k) {
    atual = k; const t = U.proj.arquivos[k] || ''; partes = U.fatiar(t, TAM()); parteI = 0;
  }
  function desenhar() {
    const m = U.mapa.ultimo, ord = m.ordem;
    if (!ord.length) { el.innerHTML = '<div class="c"><h2>🔁 Converter</h2><p class="m">Importe um projeto em 📁 Projeto.</p></div>'; return; }
    if (!atual || !U.proj.arquivos[atual]) preparar(ord.find((k) => !U.conv[k]) || ord[0]);
    const cv = U.conv[atual], feitos = ord.filter((k) => U.conv[k]).length, n = partes.length;
    el.innerHTML = '<div class="c"><h2>🔁 Converter um por um</h2>' +
      '<div class="lin"><select id="cv-arq" style="flex:1;min-width:200px">' + ord.map((k, i) => '<option value="' + U.esc(k) + '"' + (k === atual ? ' selected' : '') + '>' + (U.conv[k] ? '✅ ' : '') + (i + 1) + '. ' + U.esc(k) + '</option>').join('') + '</select>' +
      '<button class="bt" id="cv-prox">⏭ Próximo que falta</button></div>' +
      '<div class="m" style="margin-top:6px">' + feitos + ' de ' + ord.length + ' convertidos · este tem ' + U.tam((U.proj.arquivos[atual] || '').length) + (n > 1 ? ' → <b>' + n + ' partes</b> (✂️ secador)' : '') + '</div>' +
      '<div class="lin" style="margin-top:8px"><label>Virar <select id="cv-alvo"><option value="react"' + (alvo === 'react' ? ' selected' : '') + '>⚛ JS com React (mantém o visual — recomendado)</option><option value="puro"' + (alvo === 'puro' ? ' selected' : '') + '>🧱 HTML/JS puro, sem React</option></select></label>' +
      '<label class="m">Tamanho da parte <select id="cv-tam">' + [6000, 12000, 24000, 48000].map((v) => '<option' + (v === TAM() ? ' selected' : '') + ' value="' + v + '">' + v / 1000 + ' mil letras</option>').join('') + '</select></label></div>' +
      '<textarea id="cv-extra" placeholder="Pedido a mais para este arquivo (opcional). Ex.: troque o botão azul por verde; use o meu Limpador aqui…" style="min-height:60px;margin-top:8px"></textarea>' +
      '<div class="lin" style="margin-top:8px"><button class="bt f" id="cv-ia">🤖 Converter com a IA' + (n > 1 ? ' (' + n + ' partes)' : '') + '</button><button class="bt" id="cv-parar" hidden>⏹ Parar</button>' +
      '<button class="bt" id="cv-copiar">📋 Copiar pedido' + (n > 1 ? ' (parte <span id="cv-pn">' + (parteI + 1) + '</span>/' + n + ')' : '') + '</button></div>' +
      '<details style="margin-top:8px"><summary>📥 Colar a resposta de outra IA (Monica, Claude…)</summary><div class="m">Cole a resposta inteira: ele pega o código do bloco ``` sozinho.' + (n > 1 ? ' Esta é a parte <b>' + (parteI + 1) + ' de ' + n + '</b>.' : '') + '</div><textarea id="cv-cola"></textarea><button class="bt f" id="cv-cola-ok">📥 Guardar a resposta</button></details>' +
      '<div id="cv-st" class="m" style="margin-top:6px"></div>' +
      '<details style="margin-top:8px"><summary>📄 Ver o original</summary><pre class="cod">' + U.esc((U.proj.arquivos[atual] || '').slice(0, 150000)) + '</pre></details></div>' +
      (cv ? '<div class="c"><h2>✅ Convertido: <code>' + U.esc(cv.nome) + '</code></h2><div class="m">' + new Date(cv.quando).toLocaleString('pt-BR') + ' · ' + U.esc(cv.modelo || '') + (cv.rotas && cv.rotas.length ? ' · rotas: ' + U.esc(cv.rotas.join(', ')) : '') + '</div>' +
        (cv.falta && cv.falta.length ? '<div class="m" style="color:var(--av)">⚠️ FALTA: ' + U.esc(cv.falta.join(' · ')) + '</div>' : '') +
        '<textarea id="cv-saida" style="min-height:260px">' + U.esc(cv.saida) + '</textarea>' +
        '<div class="lin"><button class="bt" id="cv-salvar">💾 Guardar o que mudei</button><button class="bt" id="cv-ver">👁 Ver na prévia</button><button class="bt" id="cv-cp2">📋 Copiar</button><button class="bt" id="cv-baixa1">⬇ Baixar este</button><button class="bt" id="cv-desfaz">🗑 Desfazer conversão</button></div></div>' : '') +
      '<div class="c"><h2>📦 Levar</h2><div class="lin"><button class="bt f" id="cv-zip">📦 Baixar os convertidos (.zip)</button><button class="bt" id="cv-claude">📤 Pacote para o Claude montar</button>' + (U.noPC ? '<button class="bt" id="cv-exe">📦 Gerar .exe</button>' : '') + '</div><div class="m">O pacote leva o original, os convertidos, o mapa e a lista de rotas: é só trazer aqui na conversa.</div></div>';
    const $ = (s) => U.$(s, el), st = (t) => { $('#cv-st').textContent = t; };
    $('#cv-arq').onchange = (e) => { preparar(e.target.value); desenhar(); };
    $('#cv-prox').onclick = () => { const k = ord.find((x) => !U.conv[x]); if (!k) return U.aviso('🎉 Todos convertidos!', 'ok'); preparar(k); desenhar(); };
    $('#cv-alvo').onchange = (e) => { alvo = e.target.value; };
    $('#cv-tam').onchange = (e) => { try { localStorage.setItem('upu-tam', e.target.value); } catch (x) {} preparar(atual); desenhar(); };
    $('#cv-copiar').onclick = async () => {
      const ok = await U.copiar(pedido(atual, parteI, n, $('#cv-extra').value.trim()) + (n > 1 ? '' : ''));
      U.aviso(ok ? '📋 Pedido' + (n > 1 ? ' da parte ' + (parteI + 1) + '/' + n : '') + ' copiado. Cole na IA; depois 📥 Colar a resposta.' : 'Não deixou copiar.', ok ? 'ok' : 'ruim', 5000);
    };
    $('#cv-cola-ok').onclick = () => {
      const r = $('#cv-cola').value; if (!r.trim()) return U.aviso('Cole a resposta primeiro.', 'ruim');
      const ant = (U.conv[atual] && U.conv[atual].partes) || [], novo = ant.slice(); novo[parteI] = codigoDe(r);
      guardar(atual, n > 1 ? novo.slice(0, Math.max(novo.length, parteI + 1)).map((x) => x || '') : [codigoDe(r)], r, 'colado');
      if (n > 1 && parteI + 1 < n) { parteI++; U.aviso('📥 Parte ' + parteI + ' guardada. Agora copie o pedido da parte ' + (parteI + 1) + '.', 'ok', 5000); }
      else U.aviso('✅ ' + nomeSaida(atual) + ' guardado.', 'ok');
      desenhar();
    };
    $('#cv-ia').onclick = async () => {
      const extra = $('#cv-extra').value.trim(), b = $('#cv-ia'); b.disabled = true; $('#cv-parar').hidden = false; parando = new AbortController();
      const saidas = [], c = U.ia.cfg(); let resps = '';
      try {
        for (let i = 0; i < n; i++) {
          st('🤖 convertendo' + (n > 1 ? ' a parte ' + (i + 1) + ' de ' + n : '') + '…');
          const msgs = [{ role: 'user', content: pedido(atual, i, n, extra) + (i > 0 ? '\n\n(o fim da parte anterior já convertida era:)\n' + saidas[i - 1].split('\n').slice(-25).join('\n') : '') }];
          const r = await U.ia.perguntar(msgs, { signal: parando.signal });
          saidas.push(codigoDe(r)); resps += '\n' + r;
        }
        guardar(atual, saidas, resps, (U.ia.PROV[c.prov] || {}).nome + ' · ' + (c.modelos[c.prov] || (U.ia.PROV[c.prov] || {}).modelo));
        U.aviso('✅ ' + nomeSaida(atual) + ' convertido. Confira e veja na 👁 Prévia.', 'ok', 5000); desenhar();
      } catch (e) { st('❌ ' + (e.name === 'AbortError' ? 'parado.' : e.message)); b.disabled = false; $('#cv-parar').hidden = true; }
    };
    $('#cv-parar').onclick = () => parando && parando.abort();
    if (cv) {
      $('#cv-salvar').onclick = () => { U.conv[atual].saida = $('#cv-saida').value; U.conv[atual].partes = [U.conv[atual].saida]; U.salvar(); U.emit('convertido', atual); U.aviso('💾 Guardado.', 'ok'); };
      $('#cv-ver').onclick = () => { U.emit('previa-arquivo', atual); U.abrirAba('previa'); };
      $('#cv-cp2').onclick = async () => U.aviso((await U.copiar($('#cv-saida').value)) ? '📋 Copiado.' : 'Não deixou copiar.');
      $('#cv-baixa1').onclick = () => U.baixar(cv.nome.split('/').pop(), $('#cv-saida').value);
      $('#cv-desfaz').onclick = () => { if (!confirm('Desfazer a conversão de ' + atual + '? (o original continua)')) return; delete U.conv[atual]; U.salvar(); U.emit('convertido', atual); desenhar(); };
    }
    $('#cv-zip').onclick = () => pacote(false);
    $('#cv-claude').onclick = () => pacote(true);
    const ex = $('#cv-exe'); if (ex) ex.onclick = () => { U.abrirAba('terminal'); U.gerarExe(); };
  }
  async function pacote(paraClaude) {
    if (!window.JSZip) return U.aviso('Para montar o .zip precisa de internet na primeira vez.', 'ruim');
    const z = new JSZip(), nome = (U.proj.nome || 'projeto').replace(/[^\w.-]+/g, '_'), ks = Object.keys(U.conv);
    if (!ks.length && !paraClaude) return U.aviso('Ainda não tem arquivo convertido.', 'ruim');
    for (const k of ks) z.file('convertido/' + U.conv[k].nome, U.conv[k].saida);
    // o que não é código (css, html, json, imagens de texto) vai como está, para o projeto ficar inteiro
    for (const [k, t] of Object.entries(U.proj.arquivos)) if (!U.conv[k] && !/\.(tsx?|jsx)$/i.test(k)) z.file('convertido/' + k, t);
    const m = U.mapa.calcular();
    const rotas = new Set(); ks.forEach((k) => (U.conv[k].rotas || []).forEach((r) => rotas.add(r))); Object.values(m.rotas).forEach((l) => l.forEach((r) => rotas.add(r)));
    z.file('MAPA.md', U.mapa.md(m));
    z.file('ROTAS.md', '# Rotas /api que precisam de troca local\n\n' + [...rotas].sort().map((r) => '- ' + r).join('\n') + '\n\n## O que falta (a IA avisou)\n' + ks.flatMap((k) => (U.conv[k].falta || []).map((f) => '- ' + k + ': ' + f)).join('\n') + '\n');
    z.file('LEIA-ME.md', '# ' + (U.proj.nome || 'Projeto') + ' — convertido no SK Um por Um\n\n' + ks.length + ' de ' + m.ordem.length + ' arquivos convertidos.\n\n- convertido/ — os arquivos novos (e os que não precisavam de conversão)\n- MAPA.md — quem usa quem e a ordem\n- ROTAS.md — as rotas /api que precisam virar código local\n' + (paraClaude ? '- original/ — o projeto como veio\n\nPEDIDO PARA O CLAUDE: monte o app final com estes arquivos convertidos (modular, sem servidor), faça o src/api-local.js com as rotas do ROTAS.md e me entregue no instalador.\n' : ''));
    if (paraClaude) for (const [k, t] of Object.entries(U.proj.arquivos)) z.file('original/' + k, t);
    const b = await z.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    U.compartilhar(nome + (paraClaude ? '-para-o-Claude' : '-convertido') + '.zip', b, 'application/zip');
  }
  U.converter = { montar(e) { el = e; U.on('projeto', () => { atual = ''; if (el.closest('.painel.on')) desenhar(); }); U.on('escolher', (k) => { preparar(k); desenhar(); }); desenhar(); }, desenhar, nomeSaida };
})(window.U);
