/* =====================================================================
   Academic Hub — Laboratórios
   Motor comum das animações e simulações de estudo.

     LAB.passos(el, { quadros })   animação passo a passo; um quadro pode ter
                                   uma pergunta de previsão (p), respondida
                                   antes de o resultado aparecer
     LAB.sim(el, { controles, saida })  simulação com controles deslizantes
     LAB.sql(el, { seed, inicial, missoes })  SQLite real no navegador, com
                                   missões corrigidas automaticamente
     LAB.linhas / LAB.barras / LAB.vis   desenhos em SVG e HTML

   Quadro: { t: texto, v: visual, p: { q, ops, c, e } }
   Visual: HTML, ou um objeto (ou lista de objetos) entre:
     { caixas: [[texto, estado]], rot }        fila de caixas
     { tab: { c: colunas, l: linhas, on, off, novo }, rot }
     { raias: { nome: [[ini, fim, texto, cor]] }, max, rot }
     { fluxo: [nomes], em }                    etapas em sequência
     { cod: [linhas], em }                     código com linha ativa
   Estados e cores: on, ok, bad, warn, off, info
   ===================================================================== */
(function (global) {
  'use strict';
  const LAB = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  LAB.esc = esc;
  const alvo = el => typeof el === 'string' ? document.getElementById(el) : el;
  const lista = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const CORES = { on: 'var(--lab-on)', ok: 'var(--lab-ok)', bad: 'var(--lab-bad)', warn: 'var(--lab-warn)', info: 'var(--lab-info)', off: 'var(--lab-off)' };
  LAB.CORES = CORES;
  const fmt = (v, d) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 2 : d });
  LAB.fmt = fmt;

  /* ------------------------------ Visuais ---------------------------- */
  const rot = o => o.rot ? `<div class="lab-rot">${esc(o.rot)}</div>` : '';
  const DES = {
    caixas: o => `<div class="lab-caixas">${o.caixas.map(c => {
      const [t, e] = Array.isArray(c) ? c : [c, ''];
      return `<span class="lab-cx ${e || ''}">${esc(t)}</span>`;
    }).join('')}</div>`,
    tab: o => {
      const t = o.tab, on = lista(t.on), off = lista(t.off), novo = lista(t.novo);
      return `<div class="lab-tabw"><table class="lab-tab"><thead><tr>${t.c.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
        t.l.map((l, i) => `<tr class="${on.includes(i) ? 'on' : ''} ${off.includes(i) ? 'off' : ''} ${novo.includes(i) ? 'novo' : ''}">${
          l.map(v => v === null ? '<td class="nulo">NULL</td>' : `<td>${esc(v)}</td>`).join('')}</tr>`).join('')
        || `<tr><td class="nulo" colspan="${t.c.length}">vazia</td></tr>`}</tbody></table></div>`;
    },
    raias: o => {
      const max = o.max || Math.max(1, ...Object.values(o.raias).flat().map(b => b[1]));
      return `<div class="lab-raias">${Object.entries(o.raias).map(([n, bs]) => `
        <div class="lab-raia"><span class="lab-raia-n">${esc(n)}</span><div class="lab-raia-p">${bs.map(b =>
          `<span class="lab-bl ${b[3] || 'on'}" style="left:${b[0] / max * 100}%;width:${(b[1] - b[0]) / max * 100}%" title="${esc(b[2])}">${esc(b[2])}</span>`).join('')}</div></div>`).join('')}</div>`;
    },
    fluxo: o => `<div class="lab-fluxo">${o.fluxo.map((n, i) =>
      `<span class="lab-et ${i === o.em ? 'on' : i < o.em ? 'ok' : ''}">${esc(n)}</span>`).join('<i class="fa-solid fa-arrow-right"></i>')}</div>`,
    cod: o => `<pre class="lab-cod">${o.cod.map((l, i) => `<span class="${lista(o.em).includes(i) ? 'on' : ''}">${esc(l) || ' '}</span>`).join('')}</pre>`,
    html: o => o.html
  };
  LAB.vis = v => lista(v).map(o => {
    if (typeof o === 'string') return o;
    const k = Object.keys(DES).find(x => x in o);
    return k ? rot(o) + DES[k](o) : '';
  }).join('');

  /* Gráfico de linhas: { series: [{ n, pts, cor, pontos }], x, y, ymax, xlog, ylog, marca } */
  LAB.linhas = function (g) {
    const W = 640, H = 300, e = 54, d = 14, t = 14, b = 42;
    const px = v => g.xlog ? Math.log10(v) : v, py = v => g.ylog ? Math.log10(Math.max(v, 1e-12)) : v;
    const pts = g.series.flatMap(s => s.pts);
    const x0 = px(g.xmin != null ? g.xmin : Math.min(...pts.map(p => p[0]))), x1 = px(g.xmax != null ? g.xmax : Math.max(...pts.map(p => p[0])));
    const y0 = py(g.ymin != null ? g.ymin : g.ylog ? Math.min(...pts.map(p => p[1])) : Math.min(0, ...pts.map(p => p[1])));
    const y1 = py(g.ymax != null ? g.ymax : Math.max(...pts.map(p => p[1]))) || 1;
    const X = v => e + (px(v) - x0) / ((x1 - x0) || 1) * (W - e - d);
    const Y = v => H - b - Math.max(0, Math.min(1, (py(v) - y0) / ((y1 - y0) || 1))) * (H - t - b);
    const casas = (a, c) => Math.abs(c - a) < 3 ? 2 : Math.abs(c - a) < 20 ? 1 : 0;
    let s = '';
    for (let i = 0; i <= 4; i++) {
      const vy = y0 + (y1 - y0) * i / 4, vx = x0 + (x1 - x0) * i / 4;
      const ry = g.ylog ? 10 ** vy : vy, rx = g.xlog ? 10 ** vx : vx;
      const yy = H - b - (H - t - b) * i / 4, xx = e + (W - e - d) * i / 4;
      s += `<line x1="${e}" x2="${W - d}" y1="${yy}" y2="${yy}" class="lab-gr"/>` +
        `<text x="${e - 6}" y="${yy + 4}" text-anchor="end">${fmt(ry, casas(g.ylog ? 0 : y0, g.ylog ? 10 ** y1 : y1))}</text>` +
        `<text x="${xx}" y="${H - b + 16}" text-anchor="middle">${fmt(rx, casas(g.xlog ? 0 : x0, g.xlog ? 10 ** x1 : x1))}</text>`;
    }
    g.series.forEach(q => {
      const cor = CORES[q.cor] || q.cor || CORES.on;
      if (q.pontos) s += q.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${q.r || 4}" style="fill:${cor}"/>`).join('');
      else s += `<polyline points="${q.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" style="fill:none;stroke:${cor};stroke-width:2.5${q.trac ? ';stroke-dasharray:6 5' : ''}"/>`;
    });
    if (g.marca != null) s += `<line x1="${X(g.marca)}" x2="${X(g.marca)}" y1="${t}" y2="${H - b}" style="stroke:${CORES.warn};stroke-dasharray:4 4;stroke-width:1.5"/>`;
    const leg = g.series.filter(q => q.n).map(q => `<span><i style="background:${CORES[q.cor] || q.cor || CORES.on}"></i>${esc(q.n)}</span>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="lab-svg" role="img" aria-label="${esc(g.desc || (g.y || '') + ' em função de ' + (g.x || ''))}">${s}
      <text x="${(W + e) / 2}" y="${H - 6}" text-anchor="middle">${esc(g.x || '')}</text>
      <text x="12" y="${H / 2}" text-anchor="middle" transform="rotate(-90 12 ${H / 2})">${esc(g.y || '')}</text></svg><div class="lab-leg">${leg}</div>`;
  };

  /* Barras horizontais: [[nome, valor, cor, texto]] */
  LAB.barras = function (bs, max) {
    max = max || Math.max(...bs.map(b => b[1])) || 1;
    return `<div class="lab-barras">${bs.map(b => `<div class="lab-ba"><span>${esc(b[0])}</span><div><i style="width:${Math.max(0, Math.min(100, b[1] / max * 100))}%;background:${CORES[b[2]] || CORES.on}"></i></div><b>${esc(b[3] != null ? b[3] : fmt(b[1]))}</b></div>`).join('')}</div>`;
  };
  LAB.cartoes = cs => `<div class="lab-cartoes">${cs.map(c => `<div class="${c[2] || ''}"><span>${esc(c[0])}</span><b>${esc(c[1])}</b></div>`).join('')}</div>`;
  LAB.nota = (t, e) => `<p class="lab-nota ${e || ''}">${t}</p>`;

  /* ----------------------- Animação passo a passo --------------------- */
  LAB.passos = function (el, cfg) {
    el = alvo(el);
    if (!el) return null;
    const Q = Array.isArray(cfg) ? cfg : cfg.quadros;
    const feito = {};
    let i = 0, timer = null;
    el.classList.add('lab');
    el.innerHTML = `
      <div class="lab-topo"><span class="lab-n"></span><div class="lab-prog"><i></i></div></div>
      <div class="lab-palco"></div>
      <div class="lab-txt" aria-live="polite"></div>
      <div class="lab-perg"></div>
      <div class="lab-ctl">
        <button type="button" class="ah-btn ah-btn-ghost" data-a="ant"><i class="fa-solid fa-backward-step"></i> Anterior</button>
        <button type="button" class="ah-btn ah-btn-primary" data-a="prox">Próximo <i class="fa-solid fa-forward-step"></i></button>
        <button type="button" class="ah-btn ah-btn-ghost" data-a="play"></button>
        <button type="button" class="ah-btn ah-btn-ghost" data-a="zero" aria-label="Reiniciar"><i class="fa-solid fa-rotate-left"></i></button>
      </div>`;
    const $ = s => el.querySelector(s);
    const play = () => { $('[data-a="play"]').innerHTML = timer ? '<i class="fa-solid fa-pause"></i> Pausar' : '<i class="fa-solid fa-play"></i> Animar'; };
    const para = () => { clearInterval(timer); timer = null; play(); };
    const preso = () => Q[i].p && feito[i] == null;

    function pinta() {
      const q = Q[i];
      $('.lab-n').textContent = `Passo ${i + 1} de ${Q.length}`;
      $('.lab-prog i').style.width = (i + 1) / Q.length * 100 + '%';
      $('.lab-palco').innerHTML = LAB.vis(typeof q.v === 'function' ? q.v() : q.v);
      $('.lab-txt').innerHTML = q.t || '';
      const cx = $('.lab-perg');
      cx.innerHTML = '';
      if (q.p) {
        const r = feito[i];
        cx.innerHTML = `<p><i class="fa-solid fa-hand-point-right"></i> <strong>Antes de avançar, preveja:</strong> ${q.p.q}</p><div>${
          q.p.ops.map((o, k) => `<button type="button" class="lab-op ${r == null ? '' : k === q.p.c ? 'ok' : k === r ? 'bad' : ''}" data-op="${k}" ${r == null ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>${
          r == null ? '' : `<p class="lab-nota ${r === q.p.c ? 'ok' : 'warn'}">${r === q.p.c ? 'Isso.' : 'Não é essa.'} ${q.p.e || ''}</p>`}`;
      }
      $('[data-a="ant"]').disabled = i === 0;
      $('[data-a="prox"]').disabled = i === Q.length - 1 || preso();
      play();
    }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.op != null) { feito[i] = +b.dataset.op; para(); pinta(); return; }
      const a = b.dataset.a;
      if (a === 'play') {
        if (timer) return para();
        if (i === Q.length - 1) i = 0;
        timer = setInterval(() => {
          if (i === Q.length - 1 || preso()) return para();
          i++; pinta();
          if (i === Q.length - 1 || preso()) para();
        }, 2400);
        pinta();
        return;
      }
      para();
      if (a === 'ant') i = Math.max(0, i - 1);
      if (a === 'prox') i = Math.min(Q.length - 1, i + 1);
      if (a === 'zero') { i = 0; Object.keys(feito).forEach(k => delete feito[k]); }
      pinta();
    });
    pinta();
    return { ir: n => { i = n; pinta(); } };
  };

  /* ----------------------- Simulação com controles -------------------- */
  /* controles: { id, r, min, max, passo, v, u } | { id, r, ops: [[valor, rótulo]], v } | { id, r, texto, v } | { id, r, area: linhas, v } | { id, botao } */
  LAB.sim = function (el, cfg) {
    el = alvo(el);
    if (!el) return null;
    const v = {};
    cfg.controles.forEach(c => { v[c.id] = c.botao ? 0 : c.v; });
    el.classList.add('lab');
    el.innerHTML = `<div class="lab-ctrls">${cfg.controles.map((c, k) => c.botao
      ? `<button type="button" class="ah-btn ah-btn-primary" data-k="${k}">${c.botao}</button>`
      : `<label class="${c.area ? 'cheio' : ''}"><span>${c.r}${c.ops || c.texto || c.area ? '' : ` <b data-v="${k}"></b>`}</span>${
        c.area ? `<textarea data-k="${k}" rows="${c.area}" spellcheck="false" autocomplete="off">${esc(c.v)}</textarea>` :
        c.ops ? `<select data-k="${k}">${c.ops.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(c.v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`
        : c.texto ? `<input type="text" data-k="${k}" value="${esc(c.v)}" spellcheck="false" autocomplete="off">`
        : `<input type="range" data-k="${k}" min="${c.min}" max="${c.max}" step="${c.passo || 1}" value="${c.v}">`}</label>`).join('')}</div>
      <div class="lab-palco" aria-live="polite"></div>`;
    const palco = el.querySelector('.lab-palco');
    function pinta() {
      cfg.controles.forEach((c, k) => {
        const s = el.querySelector(`[data-v="${k}"]`);
        if (s) s.textContent = fmt(v[c.id], 3) + (c.u || '');
      });
      palco.innerHTML = LAB.vis(cfg.saida(v));
    }
    const muda = ev => {
      const k = ev.target.dataset.k;
      if (k == null) return;
      const c = cfg.controles[k];
      if (c.botao) return;
      v[c.id] = c.texto || c.area ? ev.target.value : c.ops ? (typeof c.ops[0][0] === 'number' ? +ev.target.value : ev.target.value) : +ev.target.value;
      pinta();
    };
    el.addEventListener('input', muda);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-k]');
      if (!b) return;
      const c = cfg.controles[b.dataset.k];
      v[c.id]++;
      if (c.faz) c.faz(v);
      pinta();
    });
    pinta();
    return { v, pinta };
  };

  /* --------------------- SQLite real, com missões --------------------- */
  const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';
  let motor = null;
  function carrega() {
    if (!motor) motor = new Promise((ok, erro) => {
      const ini = () => global.initSqlJs({ locateFile: f => CDN + f }).then(ok, erro);
      if (global.initSqlJs) return ini();
      const s = document.createElement('script');
      s.src = CDN + 'sql-wasm.js';
      s.onload = ini;
      s.onerror = () => { motor = null; erro(new Error('Não foi possível carregar o SQLite. Verifique a conexão.')); };
      document.head.appendChild(s);
    });
    return motor;
  }
  LAB.BIBLIOTECA = `
PRAGMA foreign_keys = ON;
CREATE TABLE autor (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE livro (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, ano INTEGER, isbn TEXT UNIQUE, preco REAL CHECK (preco >= 0));
CREATE TABLE livro_autor (livro_id INTEGER NOT NULL REFERENCES livro(id) ON DELETE CASCADE, autor_id INTEGER NOT NULL REFERENCES autor(id) ON DELETE CASCADE, PRIMARY KEY (livro_id, autor_id));
CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT UNIQUE);
CREATE TABLE emprestimo (id INTEGER PRIMARY KEY, livro_id INTEGER NOT NULL REFERENCES livro(id), cliente_id INTEGER NOT NULL REFERENCES cliente(id), data_saida TEXT NOT NULL, data_volta TEXT);
INSERT INTO autor VALUES (1,'Machado de Assis'),(2,'Clarice Lispector'),(3,'Graciliano Ramos'),(4,'Jorge Amado'),(5,'Carolina Maria de Jesus');
INSERT INTO livro VALUES (1,'Dom Casmurro',1899,'111',31.0),(2,'Memórias Póstumas de Brás Cubas',1881,'222',28.0),(3,'A Hora da Estrela',1977,'333',24.5),(4,'Vidas Secas',1938,'444',34.0),(5,'Capitães da Areia',1937,'555',27.0),(6,'Lendas Brasileiras',NULL,'666',19.9);
INSERT INTO livro_autor VALUES (1,1),(2,1),(3,2),(4,3),(5,4);
INSERT INTO cliente VALUES (1,'Ana','ana@ex.com'),(2,'Bruno','bruno@ex.com'),(3,'Carla',NULL);
INSERT INTO emprestimo VALUES (1,1,1,'2026-03-01','2026-03-10'),(2,3,1,'2026-03-12',NULL),(3,4,2,'2026-03-15',NULL),(4,1,2,'2026-04-02','2026-04-20');`;

  const roda = (db, sql) => { try { return { r: db.exec(sql), n: db.getRowsModified() }; } catch (e) { return { e: e.message }; } };
  const igual = (a, b) => JSON.stringify(a.map(x => x.values)) === JSON.stringify(b.map(x => x.values));

  LAB.sql = function (el, cfg) {
    el = alvo(el);
    if (!el) return;
    const M = cfg.missoes || [], ok = {};
    let m = 0;
    el.classList.add('lab');
    el.innerHTML = `
      ${M.length ? '<div class="lab-mis"></div>' : ''}
      <textarea class="lab-sql" spellcheck="false" aria-label="Editor SQL"></textarea>
      <div class="lab-ctl">
        <button type="button" class="ah-btn ah-btn-primary" data-a="run"><i class="fa-solid fa-play"></i> Executar</button>
        <button type="button" class="ah-btn ah-btn-ghost" data-a="tab"><i class="fa-solid fa-table"></i> Ver tabelas</button>
        ${M.length ? '<button type="button" class="ah-btn ah-btn-ghost" data-a="dica"><i class="fa-solid fa-lightbulb"></i> Dica</button><button type="button" class="ah-btn ah-btn-ghost" data-a="sol">Ver solução</button>' : ''}
      </div>
      <div class="lab-palco" aria-live="polite"><p class="lab-nota">O banco é recriado a cada execução: experimente sem medo de estragar. Ctrl + Enter executa.</p></div>`;
    const area = el.querySelector('.lab-sql'), saida = el.querySelector('.lab-palco'), mis = el.querySelector('.lab-mis');
    area.value = cfg.inicial || '';
    const seed = cfg.seed || LAB.BIBLIOTECA;
    const mostra = r => r.e ? LAB.nota('<i class="fa-solid fa-triangle-exclamation"></i> ' + esc(r.e), 'bad')
      : r.r.length ? r.r.map(x => LAB.vis({ tab: { c: x.columns, l: x.values.slice(0, 50) }, rot: x.values.length + ' linha(s)' })).join('')
      : LAB.nota('Comando executado. Linhas afetadas pelo último comando: ' + r.n + '.');
    const pinta = () => {
      if (!mis) return;
      mis.innerHTML = `<div class="lab-mis-n">${M.map((_, k) => `<button type="button" class="${k === m ? 'on' : ''} ${ok[k] ? 'ok' : ''}" data-m="${k}">Missão ${k + 1}${ok[k] ? ' ✓' : ''}</button>`).join('')}</div><p>${M[m].e}</p>`;
    };
    const abre = () => carrega().then(S => { const d = new S.Database(); d.exec(seed); return d; });
    const falha = e => { saida.innerHTML = LAB.nota(esc(e.message), 'bad'); };
    function executa() {
      saida.innerHTML = LAB.nota('executando no SQLite…');
      abre().then(db => {
        const r = roda(db, area.value);
        let h = mostra(r);
        const q = M[m];
        if (q && !(r.e && !q.erro)) {
          let certo;
          if (q.erro) certo = !!r.e && r.e.toLowerCase().includes(q.erro.toLowerCase());
          else if (q.confere) {
            /* A missão altera dados: compara o estado final com o da solução */
            return abre().then(d2 => {
              roda(d2, q.sol);
              certo = igual(roda(db, q.confere).r || [], roda(d2, q.confere).r || []);
              fim(certo, h + `<div class="lab-rot">Estado final</div>` + mostra(roda(db, q.confere)));
            });
          } else {
            return abre().then(d2 => fim(igual(r.r, roda(d2, q.sol).r || []), h));
          }
          return fim(certo, h);
        }
        saida.innerHTML = h;
      }).catch(falha);
    }
    function fim(certo, h) {
      if (certo) ok[m] = true;
      saida.innerHTML = (certo ? LAB.nota('<strong>Missão cumprida.</strong> ' + (M[m].ok || ''), 'ok')
        : LAB.nota('O resultado ainda não é o pedido. Compare as linhas, as colunas e a ordem com o enunciado.', 'warn')) + h;
      pinta();
    }
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.m != null) { m = +b.dataset.m; if (M[m].inicial) area.value = M[m].inicial; saida.innerHTML = ''; return pinta(); }
      if (b.dataset.a === 'run') executa();
      if (b.dataset.a === 'dica') saida.innerHTML = LAB.nota('<strong>Dica:</strong> ' + M[m].dica, 'info');
      if (b.dataset.a === 'sol') saida.innerHTML = `<div class="lab-rot">Uma solução possível</div><pre class="lab-cod"><span>${esc(M[m].sol)}</span></pre>`;
      if (b.dataset.a === 'tab') abre().then(db => {
        const n = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'");
        saida.innerHTML = (n[0] ? n[0].values : []).map(x => {
          const r = roda(db, `SELECT * FROM "${x[0]}" LIMIT 12`);
          const c = r.r[0] ? r.r[0].columns : db.exec(`SELECT name FROM pragma_table_info('${x[0]}')`)[0].values.map(y => y[0]);
          return LAB.vis({ rot: x[0], tab: { c, l: r.r[0] ? r.r[0].values : [] } });
        }).join('') || LAB.nota('O banco está vazio.');
      }).catch(falha);
    });
    area.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); executa(); } });
    pinta();
  };

  /* Fórmulas proposicionais: ~ & | -> <-> e parênteses (ou ¬ ∧ ∨ → ↔).
     Devolve as variáveis e as subfórmulas em ordem de cálculo, da menor para a maior. */
  LAB.formula = function (txt) {
    const tk = String(txt).replace(/<->|<=>/g, '↔').replace(/->|=>/g, '→').replace(/[~!]/g, '¬').replace(/&+|\^/g, '∧').replace(/\|+/g, '∨').replace(/\s+/g, '').split('');
    const subs = [], vars = [];
    let i = 0;
    const erro = m => { throw new Error(m); };
    const no = (t, f) => { const o = subs.find(x => x.t === t) || { t, f }; if (!subs.includes(o)) subs.push(o); return o; };
    function base() {
      const c = tk[i++];
      if (c === '¬') { const a = base(); return no('¬' + a.t, v => !a.f(v)); }
      if (c === '(') { const a = nivel(0); if (tk[i++] !== ')') erro('Falta fechar um parêntese.'); return a.t.length > 1 && a.t[0] !== '(' ? { t: '(' + a.t + ')', f: a.f } : a; }
      if (c && /[a-z]/i.test(c)) { if (!vars.includes(c)) vars.push(c); return { t: c, f: v => v[c] }; }
      return erro(c ? 'Não esperava “' + c + '” aqui.' : 'A fórmula terminou antes da hora.');
    }
    const OPS = [['↔', (a, b) => a === b], ['→', (a, b) => !a || b], ['∨', (a, b) => a || b], ['∧', (a, b) => a && b]];
    function nivel(k) {
      if (k === 4) return base();
      let a = nivel(k + 1);
      while (tk[i] === OPS[k][0]) {
        i++;
        const b = k < 2 ? nivel(k) : nivel(k + 1), x = a;      /* → e ↔ associam à direita */
        a = no(x.t + ' ' + OPS[k][0] + ' ' + b.t, v => OPS[k][1](x.f(v), b.f(v)));
      }
      return a;
    }
    const raiz = nivel(0);
    if (i < tk.length) erro('Sobrou “' + tk.slice(i).join('') + '” no fim.');
    vars.sort();
    return { t: raiz.t, f: raiz.f, vars, subs };
  };
  LAB.linhasVF = vars => Array.from({ length: 2 ** vars.length }, (_, n) =>
    Object.fromEntries(vars.map((x, k) => [x, !((n >> (vars.length - 1 - k)) & 1)])));
  LAB.vf = b => b ? 'V' : 'F';

  /* Gerador pseudoaleatório com semente: a turma inteira vê o mesmo resultado */
  LAB.sorte = function (s) {
    let a = s >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  LAB.normal = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

  global.LAB = LAB;
})(typeof window !== 'undefined' ? window : this);
