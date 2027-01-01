/* =====================================================================
   Academic Hub — Compiladores: desenhos e roteiros animados
   Depende de laboratorios.js (LAB) e compiladores.js (CC).

     CC.arvore(no)        árvore: { r: rótulo, f: filhos, s: atributo, e: estado }
     CC.grafo(g)          grafo dirigido: { nos, ar, ini }
     CC.automato(a, op)   AFN ou AFD das funções de compiladores.js
     CC.fluxo(B, op)      grafo de fluxo de blocos básicos
     CC.roda(G, cor)      grafo de interferência em círculo
     CC.matriz(m)         tabela de análise com célula destacada
     CC.roteiro(el, cfg)  campos editáveis + animação recalculada
   ===================================================================== */
(function (global) {
  'use strict';
  const CC = global.CC, LAB = global.LAB, esc = LAB.esc;
  const cx = (w, h, s, rot, x0, y0) => `<div class="cc-rolo"><svg class="cc-svg" width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="${Math.floor(x0 || 0)} ${Math.floor(y0 || 0)} ${Math.ceil(w)} ${Math.ceil(h)}" role="img" aria-label="${esc(rot)}">${s}</svg></div>`;
  const seta = (x, y, a, c) => { const p = (d, r) => (x - d * Math.cos(a + r)).toFixed(1) + ',' + (y - d * Math.sin(a + r)).toFixed(1); return `<polygon class="cc-pt ${c || ''}" points="${x.toFixed(1)},${y.toFixed(1)} ${p(9, .42)} ${p(9, -.42)}"/>`; };
  const larg = t => Math.max(1, [...String(t)].length);

  /* ------------------------------ Árvore ----------------------------- */
  CC.arvore = function (raiz, op) {
    op = op || {};
    const DY = op.dy || 58, nos = [], ar = [];
    let prof = 0;
    const faixa = no => Math.max(larg(no.r) * 8.4 + 18, no.s != null ? larg(no.s) * 6.6 + 8 : 0, 30);
    const mede = no => { const fs = (no.f || []).map(mede), w = fs.reduce((s, x) => s + x.w, 0) + Math.max(0, fs.length - 1) * 8; return { no, fs, w: Math.max(w, faixa(no)), wf: w }; };
    (function poe(m, x, k) {
      prof = Math.max(prof, k);
      let y = x + (m.w - m.wf) / 2;
      const meus = m.fs.map(f => { const c = poe(f, y, k + 1); y += f.w + 8; return c; });
      const cxn = meus.length ? (meus[0] + meus[meus.length - 1]) / 2 : x + m.w / 2;
      nos.push({ x: cxn, y: 22 + k * DY, no: m.no });
      meus.forEach(c => ar.push([cxn, 22 + k * DY, c, 22 + (k + 1) * DY]));
      return cxn;
    })(mede(raiz), 8, 0);
    const W = mede(raiz).w + 16, H = prof * DY + 44 + (nos.some(n => n.no.s != null) ? 14 : 0);
    const s = ar.map(a => `<line class="cc-ar" x1="${a[0]}" y1="${a[1] + 13}" x2="${a[2]}" y2="${a[3] - 13}"/>`).join('') +
      nos.map(({ x, y, no }) => { const w = Math.max(28, larg(no.r) * 8.4 + 14), folha = !(no.f || []).length;
        return `<g class="cc-n ${no.e || (folha ? 'folha' : '')}"><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="${folha ? 5 : 13}"/><text x="${x}" y="${y + 4.5}">${esc(no.r)}</text>${no.s != null ? `<text class="cc-at" x="${x}" y="${y + 26}">${esc(no.s)}</text>` : ''}</g>`; }).join('');
    return cx(W, H, s, op.rot || 'árvore com raiz ' + raiz.r);
  };
  /* Árvore sintática abstrata da linguagem Mini em nós desenháveis */
  CC.daExpr = (e, f) => { const x = f ? f(e) : {}, n = (r, fs) => ({ r, f: fs, ...x }); return e.k === 'num' ? n(e.tp === 'bool' ? (e.v ? 'true' : 'false') : e.tp === 'float' && Number.isInteger(e.v) ? e.v + '.0' : String(e.v), []) : e.k === 'id' ? n(e.n, []) : e.k === 'call' ? n(e.n + '()', e.as.map(a => CC.daExpr(a, f))) : e.k === 'conv' ? n('(float)', [CC.daExpr(e.a, f)]) : e.k === 'un' ? n(e.op === '-' ? '−' : e.op, [CC.daExpr(e.a, f)]) : n(e.op, [CC.daExpr(e.a, f), CC.daExpr(e.b, f)]); };
  CC.daProg = c => {
    const x = CC.daExpr, p = CC.daProg;
    switch (c.k) {
      case 'prog': return { r: 'programa', f: [...c.funcs.map(p), ...c.cs.map(p)] };
      case 'func': return { r: 'função ' + c.n, f: c.corpo.cs.map(p) };
      case 'decl': return { r: c.tp + ' ' + c.n, f: c.e ? [x(c.e)] : [] };
      case 'atrib': return { r: '=', f: [{ r: c.n, f: [] }, x(c.e)] };
      case 'if': return { r: c.b ? 'if-else' : 'if', f: [x(c.c), p(c.a), ...(c.b ? [p(c.b)] : [])] };
      case 'while': return { r: 'while', f: [x(c.c), p(c.a)] };
      case 'bloco': return { r: '{ }', f: c.cs.map(p) };
      case 'exp': return x(c.e);
      default: return { r: c.k, f: [x(c.e)] };
    }
  };

  /* ------------------------------- Grafo ----------------------------- */
  /* nos: [{ id, r, e, final, sub }]; ar: [{ de, para, r, e }] */
  CC.grafo = function (g) {
    const R = g.raio || 18, DX = g.dx || 96, DY = g.dy || 78, cam = {}, M = [];
    g.ar.forEach(a => { const m = M.find(x => x.de === a.de && x.para === a.para); if (m && !a.lat) { if (a.r && !m.rs.includes(a.r)) m.rs.push(a.r); m.e = m.e || a.e; } else M.push({ ...a, rs: a.r ? [a.r] : [] }); });
    const fila = [g.ini]; cam[g.ini] = 0;
    while (fila.length) { const u = fila.shift(); M.filter(a => a.de === u).forEach(a => { if (!(a.para in cam)) { cam[a.para] = cam[u] + 1; fila.push(a.para); } }); }
    g.nos.forEach(n => { if (!(n.id in cam)) cam[n.id] = 0; });
    const C = []; g.nos.forEach(n => (C[cam[n.id]] = C[cam[n.id]] || []).push(n));
    const P = {}, alt = Math.max(...C.map(c => c.length));
    if (g.pos) g.nos.forEach(n => { P[n.id] = { x: 50 + g.pos[n.id][0] * DX, y: g.pos[n.id][1] * DY, n }; });
    else C.forEach((c, i) => {
      const peso = n => { const ps = M.filter(a => a.para === n.id && cam[a.de] === i - 1).map(a => P[a.de].y); return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : 1e6; };
      if (i) c.sort((a, b) => peso(a) - peso(b));
      c.forEach((n, k) => { P[n.id] = { x: 50 + i * DX, y: 40 + (alt - c.length) * DY / 2 + k * DY, n }; });
    });
    let s = '', y0 = 0, y1 = 0, x1 = 0;
    Object.values(P).forEach(p => { y0 = Math.min(y0, p.y - R - 12); y1 = Math.max(y1, p.y + R + 14 + (p.n.sub ? 16 : 0)); x1 = Math.max(x1, p.x + R + 16 + (p.n.sub ? larg(p.n.sub) * 3.2 : 0)); });
    const rotu = (x, y, rs, e) => { const t = rs.length > 4 ? rs.slice(0, 4).join(',') + '…' : rs.join(','); if (!t) return ''; y0 = Math.min(y0, y - 14); y1 = Math.max(y1, y + 8); const w = larg(t) * 7 + 6; return `<rect class="cc-fr" x="${x - w / 2}" y="${y - 9}" width="${w}" height="16" rx="4"/><text class="cc-rt ${e || ''}" x="${x}" y="${y + 3.5}">${esc(t)}</text>`; };
    const rots = [];
    M.forEach(a => {
      const p = P[a.de], q = P[a.para], e = a.e || '';
      if (a.de === a.para) {
        s += `<path class="cc-ar ${e}" d="M${p.x - 9},${p.y - R + 2} C${p.x - 22},${p.y - R - 34} ${p.x + 22},${p.y - R - 34} ${p.x + 9},${p.y - R + 1}"/>` + seta(p.x + 9, p.y - R + 1, 1.95, e);
        rots.push(rotu(p.x, p.y - R - 28, a.rs, e)); return;
      }
      if (g.pos) {                                            /* posições dadas: reta, ou arco de altura h */
        const mx = (p.x + q.x) / 2 + (a.lat || 0), my = (p.y + q.y) / 2, cy = my - 2 * (a.h || 0) * DY, a1 = Math.atan2(cy - p.y, mx - p.x), a2 = Math.atan2(q.y - cy, q.x - mx);
        const X2 = q.x - (R + 2) * Math.cos(a2), Y2 = q.y - (R + 2) * Math.sin(a2), pico = a.h ? (my + cy) / 2 : my;
        s += `<path class="cc-ar ${e}" d="M${p.x + R * Math.cos(a1)},${p.y + R * Math.sin(a1)} Q${mx},${cy} ${X2},${Y2}"/>` + seta(X2, Y2, a2, e);
        y0 = Math.min(y0, pico - 12); y1 = Math.max(y1, pico + 12);
        rots.push(rotu(mx, pico - (a.h || Math.abs(q.y - p.y) > 5 ? 0 : 11), a.rs, e)); return;
      }
      const dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy), dc = cam[a.para] - cam[a.de], volta = M.some(b => b.de === a.para && b.para === a.de);
      const reto = dc === 1 && !volta;
      let f = reto ? 0 : dc === 1 ? 16 : dc > 1 ? 24 + 13 * dc : dc === 0 ? 24 : -(20 + 15 * -dc);
      const nx = dy / D, ny = -dx / D, sg = dc < 0 ? -1 : 1;
      if (dc < 0) f = -f;
      const ox = nx * f * sg, oy = ny * f * sg;
      let cxx = (p.x + q.x) / 2 + (dc < 0 ? -nx * f : ox) * 1.6, cyy = (p.y + q.y) / 2 + (dc < 0 ? Math.abs(ny) * f : oy) * 1.6;
      const a1 = Math.atan2(cyy - p.y, cxx - p.x), a2 = Math.atan2(q.y - cyy, q.x - cxx);
      const X1 = p.x + R * Math.cos(a1), Y1 = p.y + R * Math.sin(a1), X2 = q.x - (R + 2) * Math.cos(a2), Y2 = q.y - (R + 2) * Math.sin(a2);
      s += `<path class="cc-ar ${e}" d="M${X1.toFixed(1)},${Y1.toFixed(1)} Q${cxx.toFixed(1)},${cyy.toFixed(1)} ${X2.toFixed(1)},${Y2.toFixed(1)}"/>` + seta(X2, Y2, a2, e);
      const mx = .25 * X1 + .5 * cxx + .25 * X2, my = .25 * Y1 + .5 * cyy + .25 * Y2;
      y0 = Math.min(y0, my - 14); y1 = Math.max(y1, my + 14);
      rots.push(rotu(mx, my - (reto && Math.abs(dy) < 5 ? 11 : 0), a.rs, e));
    });
    const i = P[g.ini];
    if (!g.semInicio) s += `<line class="cc-ar" x1="${i.x - R - 24}" y1="${i.y}" x2="${i.x - R - 3}" y2="${i.y}"/>` + seta(i.x - R - 2, i.y, 0);
    s += rots.join('');
    s += Object.values(P).map(({ x, y, n }) => `<g class="cc-n ${n.e || ''}"><circle cx="${x}" cy="${y}" r="${R}"/>${n.final ? `<circle cx="${x}" cy="${y}" r="${R - 4}"/>` : ''}<text x="${x}" y="${y + 4.5}">${esc(n.r != null ? n.r : n.id)}</text>${n.sub ? `<text class="cc-at" x="${x}" y="${y + R + 13}">${esc(n.sub)}</text>` : ''}</g>`).join('');
    return cx(x1, y1 - y0, s, g.rot || 'grafo com ' + g.nos.length + ' nós', 0, y0);
  };

  /* op: { on: [estados], ok: [estados], arco: (t) => classe, sub, ate } */
  CC.automato = function (a, op) {
    op = op || {};
    const on = op.on || [], ok = op.ok || [], tr = op.ate != null ? a.tr.slice(0, op.ate) : a.tr;
    const ids = a.estados ? a.estados.map((_, i) => i) : [...new Set([a.ini, ...tr.flatMap(t => [t.de, t.para])])].sort((x, y) => x - y);
    const g = {};
    if (a.estados) tr.forEach(t => { const k = t.de + '>' + t.para; (g[k] = g[k] || { de: t.de, para: t.para, cs: [], e: '' }).cs.push(t.c); if (op.arco && op.arco(t)) g[k].e = op.arco(t); });
    const ar = a.estados ? Object.values(g).map(x => ({ de: x.de, para: x.para, r: CC.faixa(x.cs), e: x.e })) : tr.map(t => ({ de: t.de, para: t.para, r: t.r, h: t.h, e: op.arco ? op.arco(t) : '' }));
    const fin = op.final != null ? [op.final] : a.estados ? ids.filter(i => a.estados[i].final) : Object.keys(a.finais).map(Number);
    return CC.grafo({ nos: ids.map(i => ({ id: i, r: a.estados ? a.estados[i].nome : i, final: fin.includes(i), e: on.includes(i) ? 'on' : ok.includes(i) ? 'ok' : '', sub: op.sub ? op.sub(i) : a.estados && op.tipos && a.estados[i].final ? a.estados[i].final : '' })), ar, ini: op.ini != null ? op.ini : a.ini, pos: a.pos, dx: op.dx, dy: op.dy, raio: op.raio, rot: op.rot });
  };

  /* ----------------------- Grafo de fluxo (blocos) ------------------- */
  CC.fluxo = function (B, op) {
    op = op || {};
    const LH = 18, txt = B.map(b => b.ins.map(CC.txtI)), W = Math.max(150, ...txt.flat().map(t => larg(t) * 7.5 + 26), ...B.map((b, i) => op.lado ? larg(op.lado(i)) * 0 : 0));
    const es = 40 + B.length * 7, pos = []; let y = 12;
    B.forEach((b, i) => { const h = txt[i].length * LH + 26; pos.push({ y, h }); y += h + 30; });
    const lw = op.lado ? Math.max(...B.map((_, i) => Math.max(...op.lado(i).split('\n').map(larg)))) * 6.9 + 16 : 0;
    let s = '', d = 0, v = 0;
    B.forEach((b, i) => b.suc.forEach(j => {
      const p = pos[i], q = pos[j], e = op.arco ? op.arco(i, j) : '';
      if (j === i + 1) { const x = es + W / 2; s += `<line class="cc-ar ${e}" x1="${x}" y1="${p.y + p.h}" x2="${x}" y2="${q.y - 2}"/>` + seta(x, q.y - 1, Math.PI / 2, e); }
      else if (j > i) { const x = es + W, k = 16 + 9 * (++d), y1 = p.y + p.h - 9, y2 = q.y + 9; s += `<path class="cc-ar ${e}" d="M${x},${y1} C${x + k * 1.3},${y1} ${x + k * 1.3},${y2} ${x + 2},${y2}"/>` + seta(x + 1, y2, Math.PI, e); }
      else { const k = 20 + 9 * (++v), y1 = p.y + p.h - 9, y2 = q.y + 9; s += `<path class="cc-ar ${e}" d="M${es},${y1} C${es - k * 1.3},${y1} ${es - k * 1.3},${y2} ${es - 2},${y2}"/>` + seta(es - 1, y2, 0, e); }
    }));
    const dir = es + W + 26 + d * 12;
    s += B.map((b, i) => { const p = pos[i], c = op.no ? op.no(i) : '';
      return `<g class="cc-b ${c}"><rect x="${es}" y="${p.y}" width="${W}" height="${p.h}" rx="7"/><text class="cc-bn" x="${es + 9}" y="${p.y + 14}">B${i + 1}</text>${txt[i].map((t, k) => `<text class="cc-bi ${op.ins ? op.ins(i, k) : ''}" x="${es + 13}" y="${p.y + 31 + k * LH}">${esc(t)}</text>`).join('')}</g>${op.lado ? op.lado(i).split('\n').map((t, k) => `<text class="cc-ld" x="${dir}" y="${p.y + 16 + k * 16}">${esc(t)}</text>`).join('') : ''}`; }).join('');
    return cx(dir + lw, y - 10, s, 'grafo de fluxo com ' + B.length + ' blocos');
  };

  /* ------------------- Grafo de interferência em círculo ------------- */
  CC.CORES = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#a3e635', '#22d3ee'];
  CC.roda = function (G, cor, op) {
    op = op || {};
    const vs = Object.keys(G), n = vs.length, R = Math.max(70, n * 17), c = R + 30, P = {};
    vs.forEach((v, i) => { const a = -Math.PI / 2 + i / n * 2 * Math.PI; P[v] = [c + R * Math.cos(a), c + R * Math.sin(a)]; });
    let s = '';
    const fora = op.fora || [];
    vs.forEach((v, i) => G[v].forEach(u => { if (vs.indexOf(u) > i) s += `<line class="cc-ar ${fora.includes(u) || fora.includes(v) ? 'apaga' : ''}" x1="${P[v][0]}" y1="${P[v][1]}" x2="${P[u][0]}" y2="${P[u][1]}"/>`; }));
    s += vs.map(v => { const k = cor && cor[v] != null, e = (op.derr || []).includes(v) ? 'bad' : fora.includes(v) ? 'apaga' : op.on === v ? 'on' : ''; const w = Math.max(17, larg(v) * 4.6 + 7);
      return `<g class="cc-n ${e}"><rect x="${P[v][0] - w}" y="${P[v][1] - 15}" width="${2 * w}" height="30" rx="15" ${k ? `style="fill:${CC.CORES[cor[v]]}"` : ''}/><text ${k ? 'style="fill:#0b1220"' : ''} x="${P[v][0]}" y="${P[v][1] + 4.5}">${esc(v)}</text></g>`; }).join('');
    return cx(2 * c, 2 * c, s, 'grafo de interferência com ' + n + ' nomes');
  };

  /* ------------------------------ Tabelas ---------------------------- */
  /* { canto, l: [linhas], c: [colunas], v: (linha, coluna) => texto, on: [[l, c]], bad: (l, c) => bool, linha, coluna, corte: n } */
  CC.matriz = m => `<div class="lab-tabw"><table class="lab-tab cc-mat"><thead><tr><th>${esc(m.canto || '')}</th>${m.c.map((c, j) => `<th class="${m.coluna === c ? 'on' : ''} ${m.corte === j ? 'corte' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${
    m.l.map(l => `<tr><th class="${m.linha === l ? 'on' : ''}">${esc(m.rl ? m.rl(l) : l)}</th>${m.c.map((c, j) => `<td class="${(m.on || []).some(o => o[0] === l && o[1] === c) ? 'on' : ''} ${m.bad && m.bad(l, c) ? 'bad' : ''} ${m.corte === j ? 'corte' : ''}">${esc(m.v(l, c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  CC.lado = (...xs) => `<div class="cc-lado">${xs.map(x => `<div>${LAB.vis(x)}</div>`).join('')}</div>`;
  CC.conj = s => '{ ' + [...s].join(', ') + ' }';
  CC.fita = (ent, pos, rot) => ({ rot: rot || 'Entrada', caixas: ent.map((t, i) => [t, i < pos ? 'off' : i === pos ? 'on' : '']) });
  CC.cod = c => esc(c).replace(/\n/g, '<br>');
  /* Estados LR em cartões e a tabela AÇÃO/IR-PARA */
  CC.cartoesLR = (L, ids, on, bad) => '<div class="cc-itens">' + ids.map(i => {
    const nuc = new Set(L.E[i].nuc.keys());
    return `<div class="cc-it ${(on || []).includes(i) ? 'on' : ''} ${(bad || []).includes(i) ? 'bad' : ''}"><b>Estado ${i}</b>${[...L.E[i].itens].map(([k, la]) => `<span class="${nuc.has(k) ? '' : 'fecho'}">${esc(CC.txtItem(L, k, la))}</span>`).join('')}</div>`;
  }).join('') + '</div>';
  CC.tabLR = (L, on, linha) => CC.matriz({ canto: 'estado', l: L.E.map((e, i) => i), c: [...L.T, ...L.N], corte: L.T.length, linha,
    v: (i, t) => L.N.includes(t) ? (L.irA[i][t] ?? '') : (L.A[i][t] || []).join(' ou '),
    bad: (i, t) => !L.N.includes(t) && (L.A[i][t] || []).length > 1, on });
  /* Pilha de escopos: a tabela do topo aparece primeiro */
  CC.escopos = (E, on, nome) => E.length ? [...E].map((e, i) => ({
    rot: e.nome + (i === E.length - 1 ? ' (topo)' : ''),
    tab: { c: ['nome', 'tipo', 'linha'], l: e.s.length ? e.s.map(x => [x.n, x.tp, x.l]) : [['–', '', '']], on: i === on ? e.s.map((x, j) => x.n === nome ? j : -1).filter(j => j >= 0) : [] },
  })).reverse() : LAB.nota('A pilha está vazia.');
  /* DAG de um bloco: folhas embaixo, cada operação acima dos filhos, nomes atuais sob o nó */
  CC.desDag = (nos, on, eco) => {
    if (!nos.length) return '';
    const h = [], x = [], ar = [];
    nos.forEach(n => { h[n.id] = n.f.length ? 1 + Math.max(...n.f.map(f => h[f])) : 0; });
    const H = Math.max(...h), pos = {};
    for (let k = 0; k <= H; k++) {
      const c = nos.filter(n => h[n.id] === k);
      c.forEach((n, i) => { x[n.id] = k ? n.f.reduce((s, f) => s + x[f], 0) / n.f.length : i; });
      c.sort((a, b) => x[a.id] - x[b.id]);
      c.forEach((n, i) => { if (i) x[n.id] = Math.max(x[n.id], x[c[i - 1].id] + 1); });
    }
    const m = Math.min(...nos.map(n => x[n.id]));
    nos.forEach(n => { pos[n.id] = [x[n.id] - m, H - h[n.id]]; });
    nos.forEach(n => n.f.forEach((f, i) => ar.push({ de: n.id, para: f, lat: n.f[0] === n.f[1] ? (i ? 30 : -30) : 0, h: h[n.id] - h[f] > 1 ? .12 : 0, e: n.id === on ? 'novo' : '' })));
    return CC.grafo({ nos: nos.map(n => ({ id: n.id, r: n.r, sub: n.nomes.join(', '), e: n.id === on ? (eco ? 'ok' : 'on') : '' })), ar, pos, ini: nos[0].id, semInicio: true, dx: 84, dy: 84 });
  };
  const c_ = t => `<code>${esc(t)}</code>`;
  CC.k = c_;

  /* Erro de digitação do aluno vira aviso, não tela quebrada */
  CC.seguro = f => v => { try { return f(v); } catch (e) { return LAB.nota('<i class="fa-solid fa-triangle-exclamation"></i> ' + esc(e.message), 'warn'); } };
  CC.sim = (el, cfg) => LAB.sim(el, { ...cfg, saida: CC.seguro(cfg.saida) });

  /* Campos editáveis no alto; a cada mudança, os quadros são recalculados */
  CC.roteiro = function (el, cfg) {
    el = typeof el === 'string' ? document.getElementById(el) : el;
    el.innerHTML = '<div class="cc-campos"></div><div class="cc-quadros"></div>';
    const q = el.lastChild;
    LAB.sim(el.firstChild, { controles: cfg.controles, saida: v => {
      q.innerHTML = '';
      try {
        const Q = cfg.quadros(v);
        Q.forEach((x, i) => { if (x.pa && i) Q[i - 1].p = x.pa; });   /* pergunta feita antes do quadro que a responde */
        const d = document.createElement('div'); q.appendChild(d);
        LAB.passos(d, Q.slice(0, 160));
      } catch (e) { q.innerHTML = LAB.nota('<i class="fa-solid fa-triangle-exclamation"></i> ' + esc(e.message), 'warn'); }
      return '';
    } });
  };
})(window);
