/* =====================================================================
   Academic Hub — Compiladores: os algoritmos
   Nada aqui é encenado: as animações da disciplina mostram o que estas
   funções calculam. Sem DOM, para poder ser testado no Node:
     node ferramentas/testar-compiladores.js

   Léxico      CC.er, CC.thompson, CC.une, CC.subconjuntos, CC.minimiza, CC.varre
   Gramáticas  CC.gram, CC.first, CC.follow, CC.ll1, CC.parseLL,
               CC.semRecursao, CC.fatora, CC.lr, CC.parseLR
   Mini        CC.lex, CC.parse, CC.checa, CC.gera, CC.otimiza, CC.executa
   Código      CC.tac, CC.blocos, CC.vivas, CC.alcancam, CC.dominadores,
               CC.lacos, CC.ssa, CC.dag, CC.colore, CC.alvo, CC.maquina
   Seções citadas: Aho, Lam, Sethi e Ullman, 2. ed. (o "Livro do Dragão").
   ===================================================================== */
(function (global) {
  'use strict';
  const CC = {};
  const EPS = CC.EPS = 'ε', FIM = CC.FIM = '$';
  const erro = m => { throw new Error(m); };
  const igualSet = (a, b) => a.size === b.size && [...a].every(x => b.has(x));

  /* ================================================================== */
  /*  1. ANÁLISE LÉXICA                                                  */
  /* ================================================================== */
  const IMPRIMIVEIS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

  /* Mostra um conjunto de caracteres de forma curta: a-z0-9 */
  CC.faixa = function (cs) {
    cs = [...new Set(cs)].sort();
    if (cs.length > 75) return 'outros';
    const r = [];
    for (let i = 0; i < cs.length;) {
      let j = i;
      while (j + 1 < cs.length && cs[j + 1].charCodeAt(0) === cs[j].charCodeAt(0) + 1) j++;
      if (j - i >= 2) r.push(cs[i] + '-' + cs[j]); else for (let k = i; k <= j; k++) r.push(cs[k]);
      i = j + 1;
    }
    return r.map(x => x === ' ' ? '␣' : x).join(r.every(x => x.length === 1) ? ',' : '');
  };

  /* Expressão regular → árvore. Aceita | * + ? ( ) [a-z] [^x] . e \ para escapar */
  CC.er = function (s) {
    let i = 0;
    const uniao = () => { let a = conc(); while (s[i] === '|') { i++; a = { op: '|', a, b: conc() }; } return a; };
    const conc = () => {
      let a = null;
      while (i < s.length && s[i] !== '|' && s[i] !== ')') { const b = pos(); a = a ? { op: '.', a, b } : b; }
      return a || { op: EPS };
    };
    const pos = () => { let a = atomo(); while (i < s.length && '*+?'.includes(s[i])) a = { op: s[i++], a }; return a; };
    const esc = c => c === 'n' ? '\n' : c === 't' ? '\t' : c;
    function atomo() {
      const c = s[i++];
      if (c === '(') { const a = uniao(); if (s[i++] !== ')') erro('Falta fechar um parêntese.'); return { op: '()', a }; }
      if ('*+?'.includes(c)) erro(`O operador “${c}” precisa de algo à esquerda.`);
      if (c === EPS) return { op: EPS };
      if (c === '.') return { op: 'c', cs: IMPRIMIVEIS.slice(), r: '.' };
      if (c === '\\') { if (i >= s.length) erro('Barra invertida no fim.'); return { op: 'c', cs: [esc(s[i])], r: '\\' + s[i++] }; }
      if (c !== '[') return { op: 'c', cs: [c], r: c };
      const ini = i - 1; let neg = false; const cs = new Set();
      if (s[i] === '^') { neg = true; i++; }
      while (i < s.length && s[i] !== ']') {
        const a = s[i] === '\\' ? esc(s[++i]) : s[i]; i++;
        if (s[i] === '-' && s[i + 1] && s[i + 1] !== ']') {
          const b = s[i + 1]; i += 2;
          if (b < a) erro(`Faixa invertida: ${a}-${b}.`);
          for (let k = a.charCodeAt(0); k <= b.charCodeAt(0); k++) cs.add(String.fromCharCode(k));
        } else cs.add(a);
      }
      if (s[i++] !== ']') erro('Falta fechar o colchete.');
      return { op: 'c', cs: neg ? IMPRIMIVEIS.filter(x => !cs.has(x)) : [...cs], r: s.slice(ini, i) };
    }
    const a = uniao();
    if (i < s.length) erro('Parêntese fechado sem ter sido aberto.');
    return a;
  };
  const txtER = a => a.op === 'c' ? a.r : a.op === EPS ? EPS : a.op === '()' ? '(' + txtER(a.a) + ')'
    : a.op === '|' ? txtER(a.a) + '|' + txtER(a.b) : a.op === '.' ? txtER(a.a) + txtER(a.b) : txtER(a.a) + a.op;
  CC.txtER = txtER;

  /* Algoritmo 3.23 (McNaughton-Yamada-Thompson). cs === null é transição ε */
  CC.thompson = function (ast, base) {
    let n = base || 0;
    const tr = [], passos = [], ini = n++;
    const liga = (de, para, cs, r, h) => tr.push({ de, para, cs: cs || null, r: r || EPS, h: h || 0 });
    /* Posições do desenho clássico: união empilha, concatenação enfileira, estrela ganha arcos */
    const pos = {};
    const mede = a => {
      if (a.op === '()') { const m = mede(a.a); a.w = m.w; a.h = m.h; }
      else if (a.op === 'c' || a.op === EPS) { a.w = 1; a.h = 1; }
      else if (a.op === '.') { const x = mede(a.a), y = mede(a.b); a.w = x.w + y.w; a.h = Math.max(x.h, y.h); }
      else if (a.op === '|') { const x = mede(a.a), y = mede(a.b); a.w = Math.max(x.w, y.w) + 2; a.h = x.h + y.h; }
      else { const x = mede(a.a); a.w = x.w + 2; a.h = x.h + .9; }
      return a;
    };
    mede(ast); pos[ini] = [0, 0];
    const conta = (a, i, f, t) => passos.push({ sub: txtER(a), ini: i, fim: f, ate: tr.length, t });
    function faz(a, i) {
      let f;
      if (a.op === '()') return faz(a.a, i);
      const [x, y] = pos[i], em = (s, dx, yy) => { pos[s] = [x + dx, yy == null ? y : yy]; };
      if (a.op === 'c') { f = n++; em(f, 1); liga(i, f, a.cs, a.r); conta(a, i, f, 'símbolo: um arco rotulado entre dois estados'); return f; }
      if (a.op === EPS) { f = n++; em(f, 1); liga(i, f); conta(a, i, f, 'cadeia vazia: um arco ε'); return f; }
      if (a.op === '.') { f = faz(a.b, faz(a.a, i)); conta(a, i, f, 'concatenação: o fim da primeira parte é o início da segunda'); return f; }
      if (a.op === '|') {
        const i1 = n++; em(i1, 1, y - a.h / 2 + a.a.h / 2); liga(i, i1); const f1 = faz(a.a, i1);
        const i2 = n++; em(i2, 1, y + a.h / 2 - a.b.h / 2); liga(i, i2); const f2 = faz(a.b, i2);
        f = n++; em(f, a.w); liga(f1, f); liga(f2, f);
        conta(a, i, f, 'união: ε abre dois caminhos e ε os reúne'); return f;
      }
      const i1 = n++; em(i1, 1); liga(i, i1); const f1 = faz(a.a, i1), alt = a.a.h / 2 + .12; f = n++; em(f, a.w); liga(f1, f);
      if (a.op !== '?') liga(f1, i1, null, null, alt);
      if (a.op !== '+') liga(i, f, null, null, -alt);
      conta(a, i, f, a.op === '*' ? 'estrela: um ε volta para repetir e outro pula tudo' : a.op === '+' ? 'um ou mais: volta para repetir, mas não pula' : 'opcional: pula, mas não repete');
      return f;
    }
    const fim = faz(ast, ini);
    return { n, ini, fim, finais: { [fim]: { nome: 'aceita', ordem: 0 } }, tr, passos, pos };
  };

  /* Une vários padrões com um novo início (seção 3.8). regras: [[nome, er]] */
  CC.une = function (regras) {
    let n = 1;
    const tr = [], finais = {};
    regras.forEach(([nome, r], ordem) => {
      const a = CC.thompson(CC.er(r), n);
      tr.push({ de: 0, para: a.ini, cs: null, r: EPS }, ...a.tr);
      finais[a.fim] = { nome, ordem };
      n = a.n;
    });
    return { n, ini: 0, finais, tr };
  };

  const letra = i => i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + i % 26) + Math.floor(i / 26);

  /* Algoritmo 3.20: construção por subconjuntos, com o registro de cada passo */
  CC.subconjuntos = function (afn) {
    const eps = {}, sim = {}, alfa = new Set();
    afn.tr.forEach(t => { (t.cs ? sim : eps)[t.de] = ((t.cs ? sim : eps)[t.de] || []).concat(t); if (t.cs) t.cs.forEach(c => alfa.add(c)); });
    const fecho = T => {
      const S = new Set(T), p = [...T];
      while (p.length) for (const t of eps[p.pop()] || []) if (!S.has(t.para)) { S.add(t.para); p.push(t.para); }
      return [...S].sort((a, b) => a - b);
    };
    const move = (T, c) => [...new Set(T.flatMap(s => (sim[s] || []).filter(t => t.cs.includes(c)).map(t => t.para)))].sort((a, b) => a - b);
    const A = [...alfa].sort(), E = [], tr = [], passos = [], por = {};
    const novo = T => {
      const k = T.join();
      if (k in por) return [por[k], false];
      const fs = T.map(s => afn.finais[s]).filter(Boolean).sort((a, b) => a.ordem - b.ordem);
      por[k] = E.length;
      E.push({ nfa: T, nome: letra(E.length), final: fs[0] ? fs[0].nome : null });
      if (E.length > 400) erro('O autômato passou de 400 estados. Simplifique a expressão.');
      return [E.length - 1, true];
    };
    novo(fecho([afn.ini]));
    for (let i = 0; i < E.length; i++) for (const c of A) {
      const m = move(E[i].nfa, c);
      if (!m.length) { passos.push({ de: i, c, move: m, para: null }); continue; }
      const f = fecho(m), [j, criou] = novo(f);
      tr.push({ de: i, para: j, c });
      passos.push({ de: i, c, move: m, fecho: f, para: j, criou });
    }
    return { estados: E, tr, alfa: A, ini: 0, passos, fecho, move };
  };
  const tabelaD = d => { const T = d.estados.map(() => ({})); d.tr.forEach(t => { T[t.de][t.c] = t.para; }); return T; };
  CC.tabelaD = tabelaD;

  /* Algoritmo 3.39: refina a partição até nenhum grupo se dividir */
  CC.minimiza = function (d) {
    const T = tabelaD(d), n = d.estados.length;
    let g = [];
    const nomes = [];
    d.estados.forEach((e, i) => { const k = e.final || ''; if (!nomes.includes(k)) nomes.push(k); g[i] = nomes.indexOf(k); });
    const grupos = g => { const r = []; g.forEach((x, i) => (r[x] = r[x] || []).push(i)); return r.filter(Boolean); };
    const rod = [{ grupos: grupos(g), por: null }];
    for (;;) {
      const chaves = [], h = [];
      for (let i = 0; i < n; i++) {
        const k = g[i] + '|' + d.alfa.map(c => c in T[i] ? g[T[i][c]] : '-').join();
        if (!chaves.includes(k)) chaves.push(k);
        h[i] = chaves.indexOf(k);
      }
      const antes = new Set(g).size, dep = chaves.length;
      if (dep === antes) break;
      let por = null;                                        /* um símbolo que justifica a divisão */
      for (let i = 0; i < n && !por; i++) for (let j = i + 1; j < n && !por; j++) if (g[i] === g[j] && h[i] !== h[j]) {
        const c = d.alfa.find(c => (c in T[i] ? g[T[i][c]] : -1) !== (c in T[j] ? g[T[j][c]] : -1));
        por = { i, j, c };
      }
      g = h;
      rod.push({ grupos: grupos(g), por });
    }
    const G = rod[rod.length - 1].grupos, de = i => G.findIndex(x => x.includes(i));
    const estados = G.map(x => ({ de: x, nome: x.map(i => d.estados[i].nome).join(''), final: d.estados[x[0]].final }));
    const tr = [];
    G.forEach((x, k) => d.alfa.forEach(c => { if (c in T[x[0]]) tr.push({ de: k, para: de(T[x[0]][c]), c }); }));
    return { estados, tr, alfa: d.alfa, ini: de(0), rod };
  };

  CC.aceita = function (d, w) {
    const T = tabelaD(d), cam = [d.ini];
    let s = d.ini;
    for (const c of w) { s = T[s][c]; cam.push(s == null ? null : s); if (s == null) return { ok: false, cam }; }
    return { ok: !!d.estados[s].final, cam };
  };

  /* Maior casamento: anda até travar e volta ao último estado final */
  CC.varre = function (d, txt, pula) {
    const T = tabelaD(d), toks = [], passos = [];
    let i = 0;
    while (i < txt.length) {
      let s = d.ini, j = i, fim = -1, tipo = null;
      passos.push({ i, j, s, ev: 'inicio' });
      while (j < txt.length && T[s][txt[j]] != null) {
        s = T[s][txt[j++]];
        if (d.estados[s].final) { fim = j; tipo = d.estados[s].final; }
        passos.push({ i, j, s, fim, tipo, ev: 'anda' });
      }
      if (fim < 0) { toks.push({ t: 'ERRO', v: txt[i], i }); passos.push({ i, j, s, ev: 'erro' }); i++; continue; }
      const v = txt.slice(i, fim);
      passos.push({ i, j, s, fim, tipo, v, ev: 'token', volta: j - fim });
      if (!(pula && pula.includes(tipo))) toks.push({ t: tipo, v, i });
      i = fim;
    }
    return { toks, passos };
  };

  /* ================================================================== */
  /*  2. GRAMÁTICAS                                                      */
  /* ================================================================== */
  CC.gram = function (txt) {
    const P = [], N = [];
    let a = null;
    txt.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
      const m = l.match(/^(\S+)\s*(?:->|→|::=)\s*(.*)$/);
      let corpo;
      if (m) { a = m[1]; corpo = m[2]; } else if (l[0] === '|' && a) corpo = l.slice(1); else erro(`Não entendi a linha “${l}”. Use A -> α | β, com espaços entre os símbolos.`);
      if (!N.includes(a)) N.push(a);
      corpo.split(/(?:^|\s)\|(?:\s|$)/).forEach(alt => {
        const d = alt.trim().split(/\s+/).filter(x => x && x !== EPS && x !== 'eps');
        if (!P.some(p => p.a === a && p.d.join(' ') === d.join(' '))) P.push({ a, d });
      });
    });
    if (!P.length) erro('Escreva pelo menos uma produção.');
    if (P.length > 40) erro('Use até 40 produções.');
    return monta(P, N);
  };
  const monta = (P, N) => ({ ini: P[0].a, P, N, T: [...new Set(P.flatMap(p => p.d))].filter(x => !N.includes(x)) });
  const txtP = p => p.a + ' → ' + (p.d.join(' ') || EPS);
  CC.txtP = txtP;
  CC.txtG = g => g.N.map(a => a + ' → ' + g.P.filter(p => p.a === a).map(p => p.d.join(' ') || EPS).join(' | ')).join('\n');

  /* FIRST: aplica as regras até nada mudar; log explica cada inclusão */
  CC.first = function (g) {
    const F = {}, log = [];
    g.T.forEach(t => { F[t] = new Set([t]); });
    g.N.forEach(a => { F[a] = new Set(); });
    for (let rod = 1, mudou = true; mudou; rod++) {
      mudou = false;
      for (const p of g.P) {
        const poe = (xs, por) => {
          const nov = xs.filter(x => !F[p.a].has(x));
          if (!nov.length) return;
          nov.forEach(x => F[p.a].add(x)); mudou = true;
          log.push({ rod, p, a: p.a, nov, por, F: copia(F, g.N) });
        };
        let k = 0;
        for (; k < p.d.length; k++) {
          const X = p.d[k], ant = p.d.slice(0, k);
          poe([...F[X]].filter(x => x !== EPS), g.N.includes(X)
            ? (k ? `${ant.join(' ')} pode${ant.length > 1 ? 'm' : ''} sumir, então o começo de ${X} também é começo de ${p.a}` : `${p.a} pode começar por ${X}, então herda FIRST(${X})`)
            : (k ? `${ant.join(' ')} pode${ant.length > 1 ? 'm' : ''} sumir, e aí o primeiro símbolo é ${X}` : `a produção começa pelo terminal ${X}`));
          if (!F[X].has(EPS)) break;
        }
        if (k === p.d.length) poe([EPS], p.d.length ? 'todos os símbolos do lado direito podem sumir' : 'a produção é vazia');
      }
    }
    return { F, log };
  };
  const copia = (F, N) => Object.fromEntries(N.map(a => [a, [...F[a]]]));
  CC.firstDe = function (F, seq) {
    const r = new Set();
    for (const X of seq) { const f = F[X] || new Set([X]); f.forEach(x => { if (x !== EPS) r.add(x); }); if (!f.has(EPS)) return r; }
    r.add(EPS);
    return r;
  };

  CC.follow = function (g, F) {
    F = F || CC.first(g).F;
    const W = {}, log = [];
    g.N.forEach(a => { W[a] = new Set(); });
    W[g.ini].add(FIM);
    log.push({ rod: 0, a: g.ini, nov: [FIM], por: `${g.ini} é o símbolo inicial: depois dele vem o fim da entrada`, W: copia(W, g.N), regra: 1 });
    for (let rod = 1, mudou = true; mudou; rod++) {
      mudou = false;
      for (const p of g.P) p.d.forEach((B, k) => {
        if (!g.N.includes(B)) return;
        const beta = p.d.slice(k + 1), fb = CC.firstDe(F, beta);
        const poe = (xs, por, regra) => {
          const nov = [...xs].filter(x => x !== EPS && !W[B].has(x));
          if (!nov.length) return;
          nov.forEach(x => W[B].add(x)); mudou = true;
          log.push({ rod, p, a: B, nov, por, regra, W: copia(W, g.N) });
        };
        if (beta.length) poe(fb, `depois de ${B} vem ${beta.join(' ')}, então entra FIRST(${beta.join(' ')}) sem ε`, 2);
        if (fb.has(EPS)) poe(W[p.a], beta.length ? `${beta.join(' ')} pode sumir, então o que segue ${p.a} também segue ${B}` : `${B} é o último símbolo, então o que segue ${p.a} também segue ${B}`, 3);
      });
    }
    return { W, log };
  };

  /* Algoritmo 4.31: tabela LL(1) */
  CC.ll1 = function (g) {
    const { F } = CC.first(g), { W } = CC.follow(g, F), M = {}, conf = [];
    g.N.forEach(a => { M[a] = {}; });
    g.P.forEach((p, i) => {
      const f = CC.firstDe(F, p.d), alvo = new Set([...f].filter(x => x !== EPS));
      if (f.has(EPS)) W[p.a].forEach(x => alvo.add(x));
      alvo.forEach(t => { (M[p.a][t] = M[p.a][t] || []).push(i); if (M[p.a][t].length === 2) conf.push([p.a, t]); });
    });
    return { F, W, M, conf, T: [...g.T, FIM] };
  };

  /* Algoritmo 4.34, com recuperação em modo pânico opcional (seção 4.4.5) */
  CC.parseLL = function (g, toks, op) {
    const L = CC.ll1(g), ent = [...toks, FIM], raiz = { r: g.ini, f: [] }, pilha = [{ s: FIM }, { s: g.ini, no: raiz }], passos = [], erros = [];
    let i = 0;
    const foto = (acao, x) => passos.push({ pilha: pilha.map(x => x.s), ent: ent.slice(i), pos: i, acao, ...x });
    for (let n = 0; n < 500; n++) {
      const X = pilha[pilha.length - 1], a = ent[i];
      if (X.s === FIM) {
        if (a === FIM) { foto('aceita', { ev: 'aceita' }); break; }
        foto(`erro: sobrou “${ent.slice(i, -1).join(' ')}” depois do fim do programa`, { ev: 'erro' }); erros.push(i);
        if (!(op && op.recupera)) break;
        i = ent.length - 1; continue;
      }
      if (!g.N.includes(X.s)) {
        if (X.s === a) { foto(`casa ${a}`, { ev: 'casa' }); X.no.ok = true; pilha.pop(); i++; continue; }
        foto(`erro: esperava “${X.s}”, veio “${a === FIM ? 'fim da entrada' : a}”`, { ev: 'erro' }); erros.push(i);
        if (!(op && op.recupera)) break;
        X.no.e = 'bad'; pilha.pop(); continue;
      }
      const e = (L.M[X.s][a] || [])[0];
      if (e == null) {
        foto(`erro: M[${X.s}, ${a}] está vazia`, { ev: 'erro' }); erros.push(i);
        if (!(op && op.recupera)) break;
        if (a === FIM || (L.W[X.s].has(a) && pilha.length > 2)) { /* só o inicial na pilha: melhor descartar a entrada */ X.no.e = 'bad'; pilha.pop(); foto(`“${a}” está em FOLLOW(${X.s}): desiste de ${X.s} e segue`, { ev: 'recupera' }); }
        else { i++; foto(`descarta “${a}” e tenta de novo`, { ev: 'recupera' }); }
        continue;
      }
      const p = g.P[e];
      foto(`expande ${txtP(p)}`, { ev: 'expande', p: e });
      pilha.pop();
      X.no.f = p.d.length ? p.d.map(s => ({ r: s, f: [] })) : [{ r: EPS, f: [] }];
      for (let k = p.d.length - 1; k >= 0; k--) pilha.push({ s: p.d[k], no: X.no.f[k] });
    }
    return { passos, arvore: raiz, ok: !erros.length, erros, L };
  };

  /* Algoritmo 4.19: elimina a recursão à esquerda, direta e indireta */
  CC.semRecursao = function (g) {
    let R = {};
    const N = [...g.N], passos = [];
    g.N.forEach(a => { R[a] = g.P.filter(p => p.a === a).map(p => p.d); });
    g.N.forEach((Ai, i) => {
      for (let j = 0; j < i; j++) {
        const Aj = g.N[j];
        if (!R[Ai].some(d => d[0] === Aj)) continue;
        /* só substitui se Aj de fato alcança Ai pela esquerda */
        const alc = new Set(), p = [Aj];
        while (p.length) (R[p.pop()] || []).forEach(d => { if (N.includes(d[0]) && !alc.has(d[0])) { alc.add(d[0]); p.push(d[0]); } });
        if (!alc.has(Ai)) continue;
        R[Ai] = R[Ai].flatMap(d => d[0] === Aj ? R[Aj].map(x => [...x, ...d.slice(1)]) : [d]);
        passos.push({ t: `troca ${Aj} pelas suas produções no começo de ${Ai}`, g: foto() });
      }
      const rec = R[Ai].filter(d => d[0] === Ai && d.length > 1), nao = R[Ai].filter(d => d[0] !== Ai);
      if (!rec.length) return;
      if (!nao.length) erro(`${Ai} só tem produções recursivas: nunca termina.`);
      let L = Ai + "'"; while (N.includes(L)) L += "'";
      N.splice(N.indexOf(Ai) + 1, 0, L);
      R[Ai] = nao.map(d => [...d, L]);
      R[L] = [...rec.map(d => [...d.slice(1), L]), []];
      passos.push({ t: `${Ai} é recursivo à esquerda: cria ${L} para as repetições`, g: foto() });
    });
    function foto() { return monta(N.flatMap(a => R[a].map(d => ({ a, d }))), [...N]); }
    return { g: foto(), passos };
  };

  /* Algoritmo 4.21: fatoração à esquerda */
  CC.fatora = function (g) {
    const N = [...g.N], R = {}, passos = [];
    g.N.forEach(a => { R[a] = g.P.filter(p => p.a === a).map(p => p.d); });
    const foto = () => monta(N.flatMap(a => R[a].map(d => ({ a, d }))), [...N]);
    for (let k = 0; k < N.length && N.length < 40; k++) {
      const a = N[k];
      for (;;) {
        let pre = [];
        R[a].forEach((x, i) => R[a].forEach((y, j) => { if (j <= i) return; let n = 0; while (n < x.length && n < y.length && x[n] === y[n]) n++; if (n > pre.length) pre = x.slice(0, n); }));
        if (!pre.length) break;
        let L = a + "'"; while (N.includes(L)) L += "'";
        const com = R[a].filter(d => pre.every((s, i) => d[i] === s));
        N.splice(N.indexOf(a) + 1, 0, L);
        R[L] = com.map(d => d.slice(pre.length));
        const pos = R[a].indexOf(com[0]);
        R[a] = R[a].filter(d => !com.includes(d)); R[a].splice(pos, 0, [...pre, L]);
        passos.push({ t: `em ${a}, o prefixo comum é ${pre.join(' ')}: adia a decisão para ${L}`, g: foto() });
        if (N.length >= 40) break;
      }
    }
    return { g: foto(), passos };
  };

  /* LR(0), SLR(1), LALR(1) e LR(1) canônico (seções 4.6 e 4.7).
     prec: [[assoc, t1, t2...]] da menor para a maior; assoc 'esq', 'dir' ou 'nao' */
  CC.lr = function (g, tipo, prec) {
    const P = [{ a: g.ini + "'", d: [g.ini] }, ...g.P], N = [P[0].a, ...g.N], F = CC.first(g).F;
    const com1 = tipo === 'LR1' || tipo === 'LALR';
    const fecha = nuc => {                                  /* nuc: Map 'p.ponto' → Set de lookaheads */
      const I = new Map([...nuc].map(([k, s]) => [k, new Set(s)]));
      for (let mudou = true; mudou;) {
        mudou = false;
        for (const [k, la] of [...I]) {
          const [p, d] = k.split('.').map(Number), B = P[p].d[d];
          if (!N.includes(B)) continue;
          const novos = new Set();
          if (com1) for (const a of la) CC.firstDe(F, [...P[p].d.slice(d + 1), a]).forEach(x => novos.add(x));
          P.forEach((q, i) => {
            if (q.a !== B) return;
            const kk = i + '.0';
            if (!I.has(kk)) { I.set(kk, new Set()); mudou = true; }
            const s = I.get(kk), n = s.size; novos.forEach(x => s.add(x)); if (s.size > n) mudou = true;
          });
        }
      }
      return I;
    };
    const chave = (nuc, soNuc) => [...nuc].map(([k, s]) => k + (com1 && !soNuc ? ':' + [...s].sort().join('/') : '')).sort().join(' ');
    let E = [], por = {};
    const novo = (nuc, de, X) => {
      const k = chave(nuc);
      if (k in por) return por[k];
      if (E.length >= 250) erro('Mais de 250 estados. Use uma gramática menor.');
      por[k] = E.length; E.push({ nuc, itens: fecha(nuc), ir: {}, de, X });
      return E.length - 1;
    };
    novo(new Map([['0.0', new Set(com1 ? [FIM] : [])]]), null, null);
    for (let i = 0; i < E.length; i++) {
      const X = [];
      for (const k of E[i].itens.keys()) { const [p, d] = k.split('.').map(Number), s = P[p].d[d]; if (s != null && !X.includes(s)) X.push(s); }
      for (const s of X) {
        const nuc = new Map();
        for (const [k, la] of E[i].itens) { const [p, d] = k.split('.').map(Number); if (P[p].d[d] === s) nuc.set(p + '.' + (d + 1), new Set(la)); }
        E[i].ir[s] = novo(nuc, i, s);
      }
    }
    let fusao = null;
    if (tipo === 'LALR') {                                   /* une os estados LR(1) de mesmo núcleo */
      const g1 = {}, mapa = [];
      E.forEach((e, i) => { const k = chave(e.nuc, true); (g1[k] = g1[k] || []).push(i); });
      const Gs = Object.values(g1); Gs.forEach((x, k) => x.forEach(i => { mapa[i] = k; }));
      fusao = { antes: E.length, grupos: Gs };
      E = Gs.map(x => {
        const it = new Map(), nuc = new Map();
        x.forEach(i => { E[i].itens.forEach((s, k) => it.set(k, new Set([...(it.get(k) || []), ...s]))); E[i].nuc.forEach((s, k) => nuc.set(k, new Set([...(nuc.get(k) || []), ...s]))); });
        return { nuc, itens: it, ir: Object.fromEntries(Object.entries(E[x[0]].ir).map(([s, j]) => [s, mapa[j]])), de: E[x[0]].de == null ? null : mapa[E[x[0]].de], X: E[x[0]].X };
      });
    }
    const W = tipo === 'SLR' ? CC.follow(g, F).W : null, Ts = [...g.T, FIM];
    const nivel = {}; (prec || []).forEach((l, i) => l.slice(1).forEach(t => { nivel[t] = [i + 1, l[0]]; }));
    const conf = [], resolvidos = [];
    const A = E.map((e, i) => {
      const L = {}, poe = (t, x) => { L[t] = L[t] || []; if (!L[t].includes(x)) L[t].push(x); };
      g.T.forEach(t => { if (e.ir[t] != null) poe(t, 's' + e.ir[t]); });
      for (const [k, la] of e.itens) {
        const [p, d] = k.split('.').map(Number);
        if (d < P[p].d.length) continue;
        if (p === 0) { poe(FIM, 'ac'); continue; }
        (tipo === 'LR0' ? Ts : tipo === 'SLR' ? [...W[P[p].a]] : [...la]).forEach(t => poe(t, 'r' + p));
      }
      for (const t of Ts) {
        const x = L[t];
        if (!x || x.length < 2) continue;
        const s = x.find(y => y[0] === 's'), r = x.filter(y => y[0] === 'r');
        const term = r.length === 1 && [...P[+r[0].slice(1)].d].reverse().find(y => g.T.includes(y));
        if (s && r.length === 1 && nivel[t] && nivel[term]) {
          const [nt, as] = nivel[t], [nr] = nivel[term];
          L[t] = nr > nt || (nr === nt && as === 'esq') ? [r[0]] : nr === nt && as === 'nao' ? [] : [s];
          resolvidos.push({ i, t, s, r: r[0], fica: L[t][0] || 'erro', por: nr === nt ? 'associatividade' : 'precedência' });
        } else conf.push({ i, t, ops: x.slice(), tipo: s ? 'empilha-reduz' : 'reduz-reduz' });
      }
      return L;
    });
    const irA = E.map(e => Object.fromEntries(g.N.filter(a => e.ir[a] != null).map(a => [a, e.ir[a]])));
    return { tipo, g, P, E, A, irA, conf, resolvidos, fusao, T: Ts, N: g.N, W, F };
  };
  CC.txtItem = (L, k, la) => {
    const [p, d] = k.split('.').map(Number), q = L.P[p];
    return q.a + ' → ' + [...q.d.slice(0, d), '•', ...q.d.slice(d)].join(' ') + (la && la.size ? ',  ' + [...la].join(' / ') : '');
  };
  CC.txtItens = (L, i, soNuc) => [...(soNuc ? L.E[i].nuc : L.E[i].itens)].map(([k, la]) => CC.txtItem(L, k, la));

  /* Algoritmo 4.44. Em conflito: empilha; entre duas reduções, a primeira (como o Yacc) */
  CC.parseLR = function (L, toks) {
    const ent = [...toks, FIM], pilha = [0], nos = [], passos = [];
    let i = 0;
    for (let n = 0; n < 600; n++) {
      const s = pilha[pilha.length - 1], a = ent[i], ops = L.A[s][a] || [];
      const x = ops.find(y => y[0] === 's') || ops.find(y => y === 'ac') || ops[0];
      const f = { pilha: [...pilha], nos: [...nos], ent: ent.slice(i), x, dupla: ops.length > 1 ? ops : null };
      if (!x) {
        const esp = Object.keys(L.A[s]).filter(t => L.A[s][t].length);
        passos.push({ ...f, ev: 'erro', esp, acao: `erro: com “${a === FIM ? 'fim da entrada' : a}” não há ação no estado ${s}` });
        return { ok: false, passos, pos: i, esp };
      }
      if (x === 'ac') { passos.push({ ...f, ev: 'aceita', acao: 'aceita' }); return { ok: true, passos, arvore: nos[0] }; }
      if (x[0] === 's') {
        passos.push({ ...f, ev: 'empilha', acao: `empilha ${a} e vai ao estado ${x.slice(1)}` });
        pilha.push(+x.slice(1)); nos.push({ r: a, f: [] }); i++; continue;
      }
      const p = L.P[+x.slice(1)], k = p.d.length;
      passos.push({ ...f, ev: 'reduz', k, p, acao: `reduz por ${txtP(p)}` });
      const fs = k ? nos.splice(-k) : [{ r: EPS, f: [] }];
      if (k) pilha.splice(-k);
      nos.push({ r: p.a, f: fs });
      pilha.push(L.irA[pilha[pilha.length - 1]][p.a]);
    }
    return { ok: false, passos, pos: i, esp: [] };
  };

  /* Separa a entrada em símbolos da gramática; número e nome viram num e id se existirem */
  CC.tokens = function (g, txt) {
    const r = [], ts = [...g.T].sort((a, b) => b.length - a.length);
    let s = txt.trim();
    while (s) {
      const t = ts.find(t => s.startsWith(t) && !(/\w$/.test(t) && /^\w/.test(s.slice(t.length))));
      const m = s.match(/^\d+(\.\d+)?/), n = s.match(/^[A-Za-z_]\w*/);
      if (t) { r.push(t); s = s.slice(t.length); }
      else if (m && g.T.includes('num')) { r.push('num'); s = s.slice(m[0].length); }
      else if ((m || n) && g.T.includes('id')) { r.push('id'); s = s.slice((m || n)[0].length); }
      else erro(`“${s.split(/\s/)[0]}” não é um símbolo desta gramática. Terminais: ${g.T.join(' ')}`);
      s = s.trimStart();
    }
    if (r.length > 40) erro('Use uma entrada com até 40 símbolos.');
    return r;
  };

  /* ================================================================== */
  /*  3. MINI: uma linguagem pequena, compilada de ponta a ponta         */
  /* ================================================================== */
  const RESERVADAS = ['int', 'float', 'bool', 'if', 'else', 'while', 'print', 'return', 'true', 'false'];
  CC.lex = function (src) {
    const t = [], erros = [];
    let i = 0, l = 1, ini = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { l++; i++; ini = i; continue; }
      if (/\s/.test(c)) { i++; continue; }
      if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
      const r = src.slice(i), m = r.match(/^\d+\.\d+|^\d+/) || r.match(/^[A-Za-z_]\w*/) || r.match(/^(==|!=|<=|>=|&&|\|\||[-+*\/%<>=!(){};,])/);
      if (!m) { erros.push({ l, c: i - ini + 1, fase: 'léxico', m: `caractere “${c}” não pertence à linguagem` }); i++; continue; }
      const v = m[0];
      t.push({ t: /^\d/.test(v) ? 'num' : RESERVADAS.includes(v) ? v : /^\w/.test(v) ? 'id' : v, v, l, c: i - ini + 1 });
      i += v.length;
    }
    t.push({ t: 'fim', v: 'fim do arquivo', l, c: i - ini + 1 });
    return { t, erros };
  };

  /* Descendente recursivo, com recuperação em ; e } (modo pânico) */
  CC.parse = function (toks) {
    let i = 0;
    const erros = [], cmds = [], funcs = [], SINC = {};
    const v = () => toks[i].t, tipo = () => ['int', 'float', 'bool'].includes(v());
    const falha = m => { const k = toks[i]; erros.push({ l: k.l, c: k.c, fase: 'sintático', m }); throw SINC; };
    /* “;” e “)” esquecidos: avisa no lugar do conserto e segue como se estivessem ali (nível de frase) */
    const come = t => {
      if (v() === t) return toks[i++];
      const a = toks[i - 1], k = toks[i];
      if (a && ((t === ';' && (k.l > a.l || k.t === '}' || k.t === 'fim')) || (t === ')' && (k.t === ';' || k.t === '{')))) {
        erros.push({ l: a.l, c: a.c + a.v.length, fase: 'sintático', m: `falta “${t}” depois de “${a.v}”` });
        return a;
      }
      return falha(`esperava “${t}”, encontrou “${k.v}”`);
    };
    const NIV = [['||'], ['&&'], ['==', '!='], ['<', '<=', '>', '>='], ['+', '-'], ['*', '/', '%']];
    const expr = (n = 0) => {
      if (n === NIV.length) return unario();
      let a = expr(n + 1);
      while (NIV[n].includes(v())) { const o = toks[i++]; a = { k: 'bin', op: o.t, a, b: expr(n + 1), l: o.l }; }
      return a;
    };
    const unario = () => { if (v() === '-' || v() === '!') { const o = toks[i++]; return { k: 'un', op: o.t, a: unario(), l: o.l }; } return prim(); };
    const prim = () => {
      const k = toks[i];
      if (k.t === 'num') { i++; return { k: 'num', v: +k.v, tp: k.v.includes('.') ? 'float' : 'int', l: k.l }; }
      if (k.t === 'true' || k.t === 'false') { i++; return { k: 'num', v: +(k.t === 'true'), tp: 'bool', l: k.l }; }
      if (k.t === '(') { i++; const e = expr(); come(')'); return e; }
      if (k.t === 'id') {
        i++;
        if (v() !== '(') return { k: 'id', n: k.v, l: k.l };
        i++; const as = [];
        if (v() !== ')') { as.push(expr()); while (v() === ',') { i++; as.push(expr()); } }
        come(')');
        return { k: 'call', n: k.v, as, l: k.l };
      }
      return falha(`esperava uma expressão, encontrou “${k.v}”`);
    };
    const bloco = () => { const l = come('{').l, cs = []; while (v() !== '}' && v() !== 'fim') com(cs); come('}'); return { k: 'bloco', cs, l }; };
    const com = (cs, topo) => {
      const ini = i;
      try { const c = comando(topo); if (c) cs.push(c); } catch (e) {
        if (e !== SINC) throw e;
        while (v() !== 'fim' && v() !== ';' && v() !== '}') i++;
        if (v() === ';' || (v() === '}' && topo)) i++;
        if (i === ini) i++;
      }
    };
    const um = () => { const cs = []; com(cs); return cs[0] || { k: 'bloco', cs: [] }; };
    const comando = topo => {
      const k = toks[i];
      if (tipo()) {
        i++; const n = come('id');
        if (v() === '(') {
          if (!topo) falha('função só pode ser declarada fora de blocos');
          i++; const ps = [];
          if (v() !== ')') do { if (ps.length) i++; if (!tipo()) falha(`esperava um tipo, encontrou “${toks[i].v}”`); const t = toks[i++].t; ps.push({ tp: t, n: come('id').v, l: toks[i - 1].l }); } while (v() === ',');
          come(')');
          funcs.push({ k: 'func', tp: k.t, n: n.v, ps, corpo: bloco(), l: k.l });
          return null;
        }
        let e = null;
        if (v() === '=') { i++; e = expr(); }
        come(';');
        return { k: 'decl', tp: k.t, n: n.v, e, l: k.l };
      }
      if (k.t === 'if') { i++; come('('); const c = expr(); come(')'); const a = um(); let b = null; if (v() === 'else') { i++; b = um(); } return { k: 'if', c, a, b, l: k.l }; }
      if (k.t === 'while') { i++; come('('); const c = expr(); come(')'); return { k: 'while', c, a: um(), l: k.l }; }
      if (k.t === 'print') { i++; come('('); const e = expr(); come(')'); come(';'); return { k: 'print', e, l: k.l }; }
      if (k.t === 'return') { i++; const e = expr(); come(';'); return { k: 'return', e, l: k.l }; }
      if (k.t === '{') return bloco();
      if (k.t === 'id' && toks[i + 1].t === '=') { i += 2; const e = expr(); come(';'); return { k: 'atrib', n: k.v, e, l: k.l }; }
      if (k.t === 'id' && toks[i + 1].t === '(') { const e = prim(); come(';'); return { k: 'exp', e, l: k.l }; }
      if (k.t === 'id') { i++; return falha(`esperava “=” ou “(” depois de “${k.v}”, encontrou “${toks[i].v}”`); }
      return falha(`um comando não pode começar por “${k.v}”`);
    };
    while (v() !== 'fim') com(cmds, true);
    return { prog: { k: 'prog', funcs, cs: cmds }, erros };
  };
  CC.expr = function (txt) {
    const { t, erros } = CC.lex(txt + ';');
    if (erros.length) erro(erros[0].m);
    const r = CC.parse([{ t: 'print', v: 'print', l: 1 }, { t: '(', v: '(', l: 1 }, ...t.slice(0, -2), { t: ')', v: 'fim', l: 1 }, ...t.slice(-2)]);
    if (r.erros.length) erro(r.erros[0].m);
    return r.prog.cs[0].e;
  };

  /* Escopos e tipos (seções 2.7 e 6.5). Anota a árvore e insere conversões */
  CC.checa = function (prog, previas) {
    const erros = [], log = [], funcs = {}, esc = [], usados = {};
    const ruim = (l, m) => erros.push({ l, fase: 'semântico', m });
    const foto = (ev, x) => log.push({ ev, ...x, esc: esc.map(e => ({ nome: e.nome, s: Object.values(e.s).map(y => ({ ...y })) })) });
    const abre = (nome, l) => { esc.push({ nome, s: {} }); foto('abre', { nome, l }); };
    const fecha = l => { const e = esc[esc.length - 1]; foto('fecha', { nome: e.nome, l }); esc.pop(); };
    const declara = (n, tp, l) => {
      const e = esc[esc.length - 1];
      if (e.s[n]) { ruim(l, `“${n}” já foi declarada neste escopo, na linha ${e.s[n].l}`); return e.s[n]; }
      usados[n] = (usados[n] || 0) + 1;
      e.s[n] = { n, tp, l, u: usados[n] > 1 ? n + '_' + usados[n] : n };
      foto('declara', { n, tp, l });
      return e.s[n];
    };
    const acha = (n, l) => {
      for (let i = esc.length - 1; i >= 0; i--) if (esc[i].s[n]) { foto('usa', { n, l, em: esc[i].nome, saltos: esc.length - 1 - i }); return esc[i].s[n]; }
      foto('usa', { n, l, em: null });
      ruim(l, `“${n}” não foi declarada`);
      return null;
    };
    const conv = (e, tp) => e.tp === tp || e.tp === 'erro' || tp === 'erro' ? e : { k: 'conv', a: e, tp, l: e.l };
    const num = t => t === 'int' || t === 'float';
    function ex(e) {
      if (e.k === 'num') return e;
      if (e.k === 'conv') return e;
      if (e.k === 'id') { const s = acha(e.n, e.l); return { ...e, tp: s ? s.tp : 'erro', u: s ? s.u : e.n }; }
      if (e.k === 'un') {
        const a = ex(e.a), ok = a.tp === 'erro' || (e.op === '-' ? num(a.tp) : a.tp === 'bool');
        if (!ok) ruim(e.l, `“${e.op}” não se aplica a ${a.tp}`);
        return { ...e, a, tp: ok ? a.tp : 'erro' };
      }
      if (e.k === 'call') {
        const f = funcs[e.n], as = e.as.map(ex);
        if (!f) { ruim(e.l, `a função “${e.n}” não existe`); return { ...e, as, tp: 'erro' }; }
        if (f.ps.length !== as.length) ruim(e.l, `“${e.n}” espera ${f.ps.length} argumento(s) e recebeu ${as.length}`);
        return { ...e, tp: f.tp, as: as.map((a, i) => f.ps[i] ? cabe(a, f.ps[i].tp, e.l, `o argumento ${i + 1} de “${e.n}”`) : a) };
      }
      let a = ex(e.a), b = ex(e.b);
      if (a.tp === 'erro' || b.tp === 'erro') return { ...e, a, b, tp: 'erro' };
      const nao = () => { ruim(e.l, `“${e.op}” não se aplica a ${a.tp} e ${b.tp}`); return { ...e, a, b, tp: 'erro' }; };
      if (e.op === '&&' || e.op === '||') return a.tp === 'bool' && b.tp === 'bool' ? { ...e, a, b, tp: 'bool' } : nao();
      if (e.op === '%') return a.tp === 'int' && b.tp === 'int' ? { ...e, a, b, tp: 'int' } : nao();
      if ((e.op === '==' || e.op === '!=') && a.tp === 'bool' && b.tp === 'bool') return { ...e, a, b, tp: 'bool', op1: 'bool' };
      if (!num(a.tp) || !num(b.tp)) return nao();
      const m = a.tp === 'float' || b.tp === 'float' ? 'float' : 'int';      /* max(t1, t2) na hierarquia de tipos */
      a = conv(a, m); b = conv(b, m);
      return { ...e, a, b, tp: '+-*/'.includes(e.op) ? m : 'bool', op1: m };
    }
    function cabe(e, tp, l, onde) {
      if (e.tp === 'erro' || e.tp === tp) return e;
      if (e.tp === 'int' && tp === 'float') return conv(e, tp);
      ruim(l, `${onde} é ${tp} e recebeu ${e.tp}` + (e.tp === 'float' && tp === 'int' ? ' (perderia a parte decimal)' : ''));
      return { ...e, tp: 'erro' };
    }
    let fn = null;
    const cond = (e, l, c) => { const r = ex(e); if (r.tp !== 'bool' && r.tp !== 'erro') ruim(l, `a condição do ${c} precisa ser bool e é ${r.tp}`); return r; };
    function cm(c) {
      switch (c.k) {
        case 'decl': { const e = c.e && ex(c.e), s = declara(c.n, c.tp, c.l); return { ...c, u: s.u, e: e && cabe(e, c.tp, c.l, `“${c.n}”`) }; }
        case 'atrib': { const e = ex(c.e), s = acha(c.n, c.l); return { ...c, u: s ? s.u : c.n, e: s ? cabe(e, s.tp, c.l, `“${c.n}”`) : e }; }
        case 'if': return { ...c, c: cond(c.c, c.l, 'if'), a: cm(c.a), b: c.b && cm(c.b) };
        case 'while': return { ...c, c: cond(c.c, c.l, 'while'), a: cm(c.a) };
        case 'print': return { ...c, e: ex(c.e) };
        case 'exp': return { ...c, e: ex(c.e) };
        case 'return': { const e = ex(c.e); if (!fn) { ruim(c.l, 'return fora de função'); return { ...c, e }; } return { ...c, e: cabe(e, fn.tp, c.l, `o retorno de “${fn.n}”`) }; }
        case 'bloco': { abre('bloco', c.l); const cs = c.cs.map(cm); fecha(c.l); return { ...c, cs }; }
      }
    }
    prog.funcs.forEach(f => { if (funcs[f.n]) ruim(f.l, `a função “${f.n}” já existe`); else funcs[f.n] = f; });
    const fs = prog.funcs.map(f => {
      Object.keys(usados).forEach(k => delete usados[k]);
      fn = f; abre('função ' + f.n, f.l);
      const ps = f.ps.map(p => ({ ...p, u: declara(p.n, p.tp, p.l).u }));
      const cs = f.corpo.cs.map(cm);
      fecha(f.l); fn = null;
      return { ...f, ps, corpo: { ...f.corpo, cs } };
    });
    Object.keys(usados).forEach(k => delete usados[k]);
    abre('global', 1);
    Object.entries(previas || {}).forEach(([n, tp]) => declara(n, tp, 0));
    const cs = prog.cs.map(cm);
    fecha(0);
    return { prog: { ...prog, funcs: fs, cs }, erros, log };
  };

  /* ---------- Código de três endereços (seções 6.2, 6.4 e 6.6) -------- */
  /* { o, d, a, b, r, l, f, n, t }: operandos são nomes ou números */
  const NEG = { '<': '>=', '>=': '<', '>': '<=', '<=': '>', '==': '!=', '!=': '==' };
  CC.gera = function (prog) {
    let cod, t = 0, r = 0;
    const saida = [];
    const temp = () => 't' + (++t), rot = () => 'L' + (++r), poe = x => { cod.push(x); return x.d; };
    function val(e) {
      if (e.k === 'num') return e.v;
      if (e.k === 'id') return e.u || e.n;
      if (e.k === 'conv') { const a = val(e.a); return poe({ o: 'conv', d: temp(), a }); }
      if (e.k === 'call') { const as = e.as.map(val); as.forEach(a => poe({ o: 'param', a })); return poe({ o: 'call', d: temp(), f: e.n, n: as.length }); }
      if (e.k === 'un' && e.op === '-') { const a = val(e.a); return poe({ o: 'neg', d: temp(), a }); }
      if (e.k === 'bin' && '+-*/%'.includes(e.op)) { const a = val(e.a), b = val(e.b); return poe({ o: e.op, d: temp(), a, b, t: e.tp }); }
      const d = temp(), V = rot(), F = rot(), S = rot();        /* booleano usado como valor */
      cond(e, V, F); poe({ o: 'rot', l: V }); poe({ o: '=', d, a: 1 }); poe({ o: 'goto', l: S });
      poe({ o: 'rot', l: F }); poe({ o: '=', d, a: 0 }); poe({ o: 'rot', l: S });
      return d;
    }
    function cond(e, V, F) {
      if (e.k === 'num') return void poe({ o: 'goto', l: e.v ? V : F });
      if (e.k === 'un' && e.op === '!') return cond(e.a, F, V);
      if (e.k === 'bin' && e.op === '&&') { const m = rot(); cond(e.a, m, F); poe({ o: 'rot', l: m }); return cond(e.b, V, F); }
      if (e.k === 'bin' && e.op === '||') { const m = rot(); cond(e.a, V, m); poe({ o: 'rot', l: m }); return cond(e.b, V, F); }
      if (e.k === 'bin' && NEG[e.op]) { const a = val(e.a), b = val(e.b); poe({ o: 'if', r: e.op, a, b, l: V }); return void poe({ o: 'goto', l: F }); }
      poe({ o: 'if', r: '!=', a: val(e), b: 0, l: V }); poe({ o: 'goto', l: F });
    }
    function cm(c) {
      if (!c) return;
      if (c.k === 'decl') poe({ o: '=', d: c.u || c.n, a: c.e ? val(c.e) : 0 });
      else if (c.k === 'atrib') poe({ o: '=', d: c.u || c.n, a: val(c.e) });
      else if (c.k === 'print') poe({ o: 'print', a: val(c.e), t: c.e.tp });
      else if (c.k === 'exp') val(c.e);
      else if (c.k === 'return') poe({ o: 'ret', a: val(c.e) });
      else if (c.k === 'bloco') c.cs.forEach(cm);
      else if (c.k === 'if') {
        const V = rot(), F = rot(), S = c.b ? rot() : F;
        cond(c.c, V, F); poe({ o: 'rot', l: V }); cm(c.a);
        if (c.b) { poe({ o: 'goto', l: S }); poe({ o: 'rot', l: F }); cm(c.b); }
        poe({ o: 'rot', l: S });
      } else if (c.k === 'while') {
        const I = rot(), V = rot(), S = rot();
        poe({ o: 'rot', l: I }); cond(c.c, V, S); poe({ o: 'rot', l: V }); cm(c.a); poe({ o: 'goto', l: I }); poe({ o: 'rot', l: S });
      }
    }
    prog.funcs.forEach(f => { cod = []; f.corpo.cs.forEach(cm); cod.push({ o: 'ret', a: 0 }); saida.push({ n: f.n, ps: f.ps.map(p => p.u || p.n), cod }); });
    cod = []; prog.cs.forEach(cm); cod.push({ o: 'ret', a: 0 });
    saida.push({ n: 'main', ps: [], cod });
    return saida;
  };
  CC.txtI = x => {
    const v = a => String(a);
    switch (x.o) {
      case '=': return `${x.d} = ${v(x.a)}`;
      case 'neg': return `${x.d} = -${v(x.a)}`;
      case 'conv': return `${x.d} = (float) ${v(x.a)}`;
      case 'goto': return `goto ${x.l}`;
      case 'if': return `if ${v(x.a)} ${x.r} ${v(x.b)} goto ${x.l}`;
      case 'rot': return `${x.l}:`;
      case 'param': return `param ${v(x.a)}`;
      case 'call': return `${x.d} = call ${x.f}, ${x.n}`;
      case 'ret': return `return ${v(x.a)}`;
      case 'print': return `print ${v(x.a)}`;
      case 'phi': return `${x.d} = φ(${x.as.join(', ')})`;
      default: return `${x.d} = ${v(x.a)} ${x.o} ${v(x.b)}`;
    }
  };

  /* Lê código de três endereços digitado, um por linha */
  CC.tac = function (txt) {
    const op = s => /^-?\d+(\.\d+)?$/.test(s) ? +s : /^[A-Za-z_]\w*$/.test(s) ? s : erro(`“${s}” não é um nome nem um número.`);
    const cod = txt.split('\n').map(l => l.trim()).filter(Boolean).flatMap(l => {
      let m;
      const r = [];
      if ((m = l.match(/^(\w+)\s*:\s*(.*)$/))) { r.push({ o: 'rot', l: m[1] }); l = m[2]; if (!l) return r; }
      if ((m = l.match(/^goto\s+(\w+)$/))) return [...r, { o: 'goto', l: m[1] }];
      if ((m = l.match(/^if\s+(\S+)\s*(<=|>=|==|!=|<|>)\s*(\S+)\s+goto\s+(\w+)$/))) return [...r, { o: 'if', r: m[2], a: op(m[1]), b: op(m[3]), l: m[4] }];
      if ((m = l.match(/^(return|print|param)\s+(\S+)$/))) return [...r, { o: m[1] === 'return' ? 'ret' : m[1], a: op(m[2]) }];
      if ((m = l.match(/^(\w+)\s*=\s*(\S+?)\s*([-+*\/%])\s*(\S+)$/)) && m[2]) return [...r, { o: m[3], d: op(m[1]), a: op(m[2]), b: op(m[4]) }];
      if ((m = l.match(/^(\w+)\s*=\s*-\s*([A-Za-z_]\w*)$/))) return [...r, { o: 'neg', d: m[1], a: m[2] }];
      if ((m = l.match(/^(\w+)\s*=\s*(\S+)$/))) return [...r, { o: '=', d: op(m[1]), a: op(m[2]) }];
      return erro(`Não entendi “${l}”. Use x = a + b, x = a, if a < b goto L, goto L, L:, print x ou return x.`);
    });
    if (!cod.length) erro('Escreva pelo menos uma instrução.');
    if (cod.length > 60) erro('Use até 60 instruções.');
    const rs = cod.filter(x => x.o === 'rot').map(x => x.l);
    cod.forEach(x => { if (x.l && x.o !== 'rot' && !rs.includes(x.l)) erro(`O rótulo ${x.l} não existe.`); });
    return cod;
  };

  const ehVar = a => typeof a === 'string';
  const usa = CC.usa = x => (x.o === 'phi' ? x.as : [x.a, x.b]).filter(ehVar);
  const def = CC.def = x => x.d || null;
  const puro = x => x.d && x.o !== 'call';

  /* ---------- Blocos básicos (algoritmo 8.5) ------------------------- */
  CC.blocos = function (cod) {
    const lid = cod.map((x, i) => i === 0 || x.o === 'rot' && cod[i - 1].o !== 'rot' || ['goto', 'if', 'ret'].includes(cod[i - 1].o));
    const B = [];
    cod.forEach((x, i) => { if (lid[i]) B.push({ n: B.length, ini: i, ins: [], suc: [], pre: [] }); B[B.length - 1].ins.push(x); });
    const de = l => B.find(b => b.ins.some(x => x.o === 'rot' && x.l === l));
    B.forEach((b, i) => {
      const u = b.ins[b.ins.length - 1], s = [];
      if (u.o === 'goto' || u.o === 'if') s.push(de(u.l).n);
      if (u.o !== 'goto' && u.o !== 'ret' && B[i + 1]) s.push(i + 1);
      b.suc = [...new Set(s)];
      b.suc.forEach(k => B[k].pre.push(i));
    });
    B.lideres = lid;
    return B;
  };

  /* ---------- Fluxo de dados (seção 9.2) ------------------------------ */
  /* Variáveis vivas: para trás, união. saidaProg: vivas no fim do programa */
  CC.vivas = function (B, saidaProg) {
    const use = [], dfs = [], IN = B.map(() => new Set()), OUT = B.map(() => new Set()), rod = [];
    B.forEach(b => {
      const u = new Set(), d = new Set();
      b.ins.forEach(x => { usa(x).forEach(v => { if (!d.has(v)) u.add(v); }); if (x.d) d.add(x.d); });
      use.push(u); dfs.push(d);
    });
    for (let mudou = true; mudou;) {
      mudou = false;
      for (let i = B.length - 1; i >= 0; i--) {
        const o = new Set(B[i].suc.flatMap(s => [...IN[s]]));
        if (!B[i].suc.length) (saidaProg || []).forEach(v => o.add(v));
        const n = new Set([...use[i], ...[...o].filter(v => !dfs[i].has(v))]);
        if (!igualSet(n, IN[i]) || !igualSet(o, OUT[i])) mudou = true;
        IN[i] = n; OUT[i] = o;
      }
      rod.push({ IN: IN.map(s => [...s].sort()), OUT: OUT.map(s => [...s].sort()), mudou });
    }
    const porIns = B.map((b, i) => {                         /* vivas logo depois de cada instrução */
      let v = new Set(OUT[i]); const r = [];
      for (let k = b.ins.length - 1; k >= 0; k--) { r[k] = new Set(v); const x = b.ins[k]; if (x.d) v.delete(x.d); usa(x).forEach(y => v.add(y)); }
      return r;
    });
    return { use, def: dfs, IN, OUT, rod, porIns };
  };

  /* Definições que alcançam: para a frente, união */
  CC.alcancam = function (B) {
    const D = []; B.forEach((b, i) => b.ins.forEach((x, k) => { if (x.d) D.push({ n: 'd' + (D.length + 1), v: x.d, b: i, k, t: CC.txtI(x) }); }));
    const gen = B.map((b, i) => new Set(D.filter(d => d.b === i && !D.some(e => e.b === i && e.v === d.v && e.k > d.k)).map(d => d.n)));
    const kill = B.map((b, i) => { const vs = new Set(D.filter(d => d.b === i).map(d => d.v)); return new Set(D.filter(d => vs.has(d.v) && !gen[i].has(d.n)).map(d => d.n)); });
    const IN = B.map(() => new Set()), OUT = B.map(() => new Set()), rod = [];
    for (let mudou = true; mudou;) {
      mudou = false;
      B.forEach((b, i) => {
        IN[i] = new Set(b.pre.flatMap(p => [...OUT[p]]));
        const o = new Set([...gen[i], ...[...IN[i]].filter(d => !kill[i].has(d))]);
        if (!igualSet(o, OUT[i])) mudou = true;
        OUT[i] = o;
      });
      const ord = s => [...s].sort((a, b) => a.slice(1) - b.slice(1));
      rod.push({ IN: IN.map(ord), OUT: OUT.map(ord), mudou });
    }
    return { D, gen, kill, IN, OUT, rod };
  };

  /* ---------- Dominadores, laços e SSA (seções 9.6 e 6.2.4) ---------- */
  CC.dominadores = function (B) {
    const alc = new Set([0]), p = [0];
    while (p.length) B[p.pop()].suc.forEach(s => { if (!alc.has(s)) { alc.add(s); p.push(s); } });
    const T = new Set(alc), D = B.map((_, i) => i === 0 ? new Set([0]) : new Set(T));
    for (let mudou = true; mudou;) {
      mudou = false;
      for (const i of alc) {
        if (!i) continue;
        const ps = B[i].pre.filter(x => alc.has(x)), n = new Set([...T].filter(x => ps.every(q => D[q].has(x)))); n.add(i);
        if (!igualSet(n, D[i])) { D[i] = n; mudou = true; }
      }
    }
    const idom = B.map((_, i) => !alc.has(i) || !i ? null : [...D[i]].filter(x => x !== i).sort((a, b) => D[b].size - D[a].size)[0]);
    const DF = B.map(() => new Set());                       /* fronteira de dominância (Cytron et al., 1991) */
    B.forEach((b, i) => { const ps = b.pre.filter(x => alc.has(x)); if (!alc.has(i) || ps.length < 2) return; ps.forEach(q => { let r = q; while (r !== idom[i] && r != null) { DF[r].add(i); r = idom[r]; } }); });
    return { D, idom, DF, alc };
  };
  CC.lacos = function (B, dom) {
    dom = dom || CC.dominadores(B);
    const L = [];
    B.forEach((b, n) => b.suc.forEach(c => {
      if (!dom.alc.has(n) || !dom.D[n].has(c)) return;        /* n → c volta para quem o domina */
      const S = new Set([c, n]), p = n === c ? [] : [n];
      while (p.length) B[p.pop()].pre.forEach(q => { if (!S.has(q) && dom.alc.has(q)) { S.add(q); p.push(q); } });
      const j = L.find(x => x.cab === c);
      if (j) { S.forEach(x => j.nos.add(x)); j.volta.push(n); } else L.push({ cab: c, nos: S, volta: [n] });
    }));
    return L;
  };
  CC.ssa = function (B) {
    const dom = CC.dominadores(B), V = CC.vivas(B), N = B.map(b => ({ ...b, ins: b.ins.map(x => ({ ...x })), phi: [] }));
    const defs = {}; B.forEach((b, i) => { if (dom.alc.has(i)) b.ins.forEach(x => { if (x.d) (defs[x.d] = defs[x.d] || new Set()).add(i); }); });
    Object.entries(defs).forEach(([v, bs]) => {
      const W = [...bs], tem = new Set();
      while (W.length) dom.DF[W.pop()].forEach(y => { if (tem.has(y) || !V.IN[y].has(v)) return; tem.add(y); N[y].phi.push({ o: 'phi', v, d: v, as: N[y].pre.map(() => v) }); if (!bs.has(y)) W.push(y); });
    });
    const cont = {}, pil = {};
    const topo = v => pil[v] && pil[v].length ? v + pil[v][pil[v].length - 1] : v + '0';
    const novo = v => { cont[v] = (cont[v] || 0) + 1; (pil[v] = pil[v] || []).push(cont[v]); return v + cont[v]; };
    (function anda(i) {
      const em = [];
      N[i].phi.forEach(x => { x.d = novo(x.v); em.push(x.v); });
      N[i].ins.forEach(x => { if (ehVar(x.a)) x.a = topo(x.a); if (ehVar(x.b)) x.b = topo(x.b); if (x.d) { const v = x.d; x.d = novo(v); em.push(v); } });
      B[i].suc.forEach(s => N[s].phi.forEach(x => { x.as[N[s].pre.indexOf(i)] = topo(x.v); }));
      B.forEach((_, k) => { if (dom.idom[k] === i) anda(k); });
      em.forEach(v => pil[v].pop());
    })(0);
    N.forEach(b => {                                          /* φ entra depois dos rótulos do bloco */
      let k = 0; while (b.ins[k] && b.ins[k].o === 'rot') k++;
      b.ins.splice(k, 0, ...b.phi);
    });
    return { B: N, dom };
  };

  /* ---------- DAG de um bloco básico (seções 6.1 e 8.5) -------------- */
  CC.dag = function (ins) {
    const nos = [], por = {}, atual = {}, passos = [];
    const no = (k, x) => { if (k in por) return [por[k], false]; por[k] = nos.length; nos.push({ id: nos.length, nomes: [], ...x }); return [nos.length - 1, true]; };
    const de = a => ehVar(a) && a in atual ? atual[a] : no('folha ' + a, { r: ehVar(a) ? a + '₀' : String(a), f: [] })[0];
    const COM = ['+', '*'];
    ins.forEach(x => {
      if (!x.d || x.o === 'call') return;
      let n, criou;
      if (x.o === '=') { n = de(x.a); criou = false; }
      else {
        const f = [x.a, x.b].filter(y => y != null).map(de), g = COM.includes(x.o) ? [...f].sort((a, b) => a - b) : f;
        [n, criou] = no(x.o + ' ' + g.join(), { r: x.o === 'neg' ? '−' : x.o, f });
      }
      nos.forEach(y => { y.nomes = y.nomes.filter(z => z !== x.d); });
      nos[n].nomes.push(x.d); atual[x.d] = n;
      passos.push({ x, n, criou, nos: nos.map(y => ({ ...y, nomes: [...y.nomes] })) });
    });
    return { nos, atual, passos };
  };

  /* ---------- Otimizações (seções 8.5, 8.7 e 9.1) -------------------- */
  const calc = (o, a, b, t) => {
    switch (o) {
      case '+': return a + b; case '-': return a - b; case '*': return a * b;
      case '/': return b === 0 ? null : t === 'float' ? a / b : Math.trunc(a / b) || 0;
      case '%': return b === 0 ? null : a % b || 0;
      case 'neg': return -a || 0; case 'conv': return a;
    }
    return null;
  };
  const rel = (r, a, b) => r === '<' ? a < b : r === '<=' ? a <= b : r === '>' ? a > b : r === '>=' ? a >= b : r === '==' ? a === b : a !== b;
  CC.rel = rel;

  /* Cada passe recebe o código e devolve { cod, nota } com o que fez */
  const PASSES = CC.PASSES = {
    'dobra de constantes e álgebra': (cod, n) => cod.map(x => {
      const c = v => typeof v === 'number';
      if (x.o === 'if' && c(x.a) && c(x.b)) { n.push(CC.txtI(x)); return rel(x.r, x.a, x.b) ? { o: 'goto', l: x.l } : null; }
      if (!x.d || x.o === '=' || x.o === 'call') return x;
      let r = null;
      if (c(x.a) && (x.b == null || c(x.b))) r = calc(x.o, x.a, x.b, x.t);
      else if ((x.o === '+' || x.o === '-') && x.b === 0) r = x.a;
      else if (x.o === '+' && x.a === 0) r = x.b;
      else if ((x.o === '*' || x.o === '/') && x.b === 1) r = x.a;
      else if (x.o === '*' && x.a === 1) r = x.b;
      else if (x.o === '*' && x.t !== 'float' && (x.a === 0 || x.b === 0)) r = 0;
      else if (x.o === '-' && x.t !== 'float' && x.a === x.b) r = 0;      /* com reais, ∞ − ∞ é NaN */
      if (r == null || (typeof r === 'number' && !isFinite(r))) return x;
      n.push(CC.txtI(x));
      return { o: '=', d: x.d, a: r };
    }).filter(Boolean),

    'propagação de cópias e constantes': (cod, n) => {
      const r = [];
      CC.blocos(cod).forEach(b => {
        const K = new Map();
        b.ins.forEach(x => {
          const y = { ...x };
          ['a', 'b'].forEach(k => { if (ehVar(y[k]) && K.has(y[k])) { n.push(`${y[k]} → ${K.get(y[k])}`); y[k] = K.get(y[k]); } });
          if (y.d) { K.delete(y.d); [...K].forEach(([k, v]) => { if (v === y.d) K.delete(k); }); if (y.o === '=' && y.a !== y.d) K.set(y.d, y.a); }
          if (!(y.o === '=' && y.a === y.d)) r.push(y);
        });
      });
      return r;
    },

    'subexpressões comuns': (cod, n) => {
      const r = [];
      CC.blocos(cod).forEach(b => {
        let D = [];
        b.ins.forEach(x => {
          let y = x;
          if (puro(x) && x.o !== '=') {
            const igual = D.find(z => z.o === x.o && z.t === x.t && ((z.a === x.a && z.b === x.b) || (['+', '*'].includes(x.o) && z.a === x.b && z.b === x.a)));
            if (igual) { n.push(CC.txtI(x)); y = { o: '=', d: x.d, a: igual.d }; }
          }
          if (x.d) D = D.filter(z => z.d !== x.d && z.a !== x.d && z.b !== x.d);
          if (y === x && puro(x) && x.o !== '=' && x.a !== x.d && x.b !== x.d) D.push(x);
          r.push(y);
        });
      });
      return r;
    },

    /* t = a + b; x = t  vira  x = a + b, se t não for mais lido */
    'junção de cópias': (cod, n) => {
      const B = CC.blocos(cod), V = CC.vivas(B);
      return B.flatMap((b, i) => {
        const r = [];
        for (let k = 0; k < b.ins.length; k++) {
          const x = b.ins[k], y = b.ins[k + 1];
          if (x.d && x.o !== '=' && y && y.o === '=' && y.a === x.d && y.d !== x.d && !V.porIns[i][k + 1].has(x.d)) { n.push(`${CC.txtI(x)}; ${CC.txtI(y)}`); r.push({ ...x, d: y.d }); k++; } else r.push(x);
        }
        return r;
      });
    },

    'código morto': (cod, n) => {
      const B = CC.blocos(cod), V = CC.vivas(B);
      return B.flatMap((b, i) => b.ins.filter((x, k) => {
        const morto = puro(x) && !V.porIns[i][k].has(x.d) && !(['/', '%'].includes(x.o) && !(typeof x.b === 'number' && x.b !== 0));
        if (morto) n.push(CC.txtI(x));
        return !morto;
      }));
    },

    'limpeza de desvios': (cod, n) => {
      let c = cod.slice();
      const B = CC.blocos(c), alc = CC.dominadores(B).alc;
      c = B.flatMap((b, i) => { if (alc.has(i)) return b.ins; n.push(`bloco B${i + 1} inalcançável`); return []; });
      const fim = l => { let v = l; for (let k = 0; k < 20; k++) { let i = c.findIndex(x => x.o === 'rot' && x.l === v); while (c[i] && c[i].o === 'rot') i++; if (c[i] && c[i].o === 'goto' && c[i].l !== v) v = c[i].l; else break; } return v; };
      c = c.map(x => { if (!x.l || x.o === 'rot') return x; const f = fim(x.l); if (f === x.l) return x; n.push(`${x.l} → ${f}`); return { ...x, l: f }; });
      for (let i = 0; i < c.length; i++) {
        const segue = (l, k) => { while (c[k] && c[k].o === 'rot') { if (c[k].l === l) return true; k++; } return false; };
        if (c[i].o === 'if' && c[i + 1] && c[i + 1].o === 'goto' && segue(c[i].l, i + 2)) { n.push('inverte ' + CC.txtI(c[i])); c.splice(i, 2, { ...c[i], r: NEG[c[i].r], l: c[i + 1].l }); }
        if ((c[i].o === 'goto' || c[i].o === 'if') && segue(c[i].l, i + 1)) { n.push('remove ' + CC.txtI(c[i])); c.splice(i, 1); i--; }
      }
      const us = new Set(c.filter(x => x.o !== 'rot' && x.l).map(x => x.l));
      return c.filter(x => x.o !== 'rot' || us.has(x.l));
    },

    'invariante de laço': (cod, n) => {
      const B = CC.blocos(cod), dom = CC.dominadores(B), V = CC.vivas(B);
      for (const L of CC.lacos(B, dom)) {
        const cab = B[L.cab], dentro = [...L.nos].sort((a, b) => a - b);
        const ult = cab.n > 0 ? B[cab.n - 1] : null;          /* o pré-cabeçalho fica logo antes do laço */
        if (!ult || L.nos.has(ult.n) || ['goto', 'ret', 'if'].includes(ult.ins[ult.ins.length - 1].o)) continue;
        if (cab.pre.some(p => !L.nos.has(p) && p !== ult.n)) continue;
        const defs = v => dentro.reduce((s, i) => s + B[i].ins.filter(x => x.d === v).length, 0);
        for (const i of dentro) for (const x of B[i].ins) {
          if (!puro(x) || x.o === '=' || ['/', '%'].includes(x.o)) continue;
          if (usa(x).some(v => defs(v)) || defs(x.d) !== 1 || V.IN[L.cab].has(x.d)) continue;
          const sai = dentro.flatMap(k => B[k].suc).filter(s => !L.nos.has(s));
          if (sai.some(s => V.IN[s].has(x.d))) continue;
          n.push(CC.txtI(x));
          const r = cod.slice(); r.splice(r.indexOf(x), 1); r.splice(cab.ini, 0, x);
          return r;
        }
      }
      return cod;
    }
  };
  CC.passe = (nome, cod) => { const n = []; const r = PASSES[nome](cod, n); return { cod: r, nota: n }; };
  CC.otimiza = function (funcs, quais) {
    const hist = [];
    const r = funcs.map(f => {
      let cod = f.cod;
      for (let rod = 1; rod <= 30; rod++) {
        let mudou = false;
        for (const p of quais || Object.keys(PASSES)) {
          const x = CC.passe(p, cod);
          if (x.nota.length) { mudou = true; hist.push({ f: f.n, rod, p, nota: x.nota, antes: cod.length, depois: x.cod.length, cod: x.cod }); }
          cod = x.cod;
        }
        if (!mudou) break;
      }
      return { ...f, cod };
    });
    return { funcs: r, hist };
  };

  const fmtV = (v, t) => t === 'bool' ? (v ? 'true' : 'false') : t === 'float' && Number.isInteger(v) ? v + '.0' : String(Number.isInteger(v) ? v : +v.toFixed(6));

  /* Interpretador do código de três endereços */
  /* olha(evento, pilha, saida, valor): chamada em cada entrada e saída de função, para desenhar a pilha */
  CC.executa = function (funcs, max, olha) {
    const F = Object.fromEntries(funcs.map(f => [f.n, f])), saida = [], pilha = [];
    let n = 0, prof = 0;
    const avisa = (ev, x) => { if (olha) olha(ev, pilha.map(r => ({ f: r.f.n, ps: r.f.ps, M: { ...r.M } })), [...saida], x); };
    function roda(f, args) {
      if (++prof > 2000) erro('Estouro de pilha: recursão sem caso base?');
      const M = {}, c = f.cod, R = {}, par = [];
      f.ps.forEach((p, i) => { M[p] = args[i]; });
      pilha.push({ f, M }); avisa('entra');
      c.forEach((x, i) => { if (x.o === 'rot') R[x.l] = i; });
      const v = a => ehVar(a) ? (M[a] === undefined ? 0 : M[a]) : a;
      for (let i = 0; i < c.length; i++) {
        const x = c[i];
        if (x.o === 'rot') continue;
        if (++n > (max || 300000)) erro('Parado depois de ' + (max || 300000) + ' instruções: laço infinito?');
        if (x.o === '=') M[x.d] = v(x.a);
        else if (x.o === 'goto') i = R[x.l];
        else if (x.o === 'if') { if (rel(x.r, v(x.a), v(x.b))) i = R[x.l]; }
        else if (x.o === 'param') par.push(v(x.a));
        else if (x.o === 'call') M[x.d] = roda(F[x.f], par.splice(par.length - x.n));
        else if (x.o === 'print') saida.push(fmtV(v(x.a), x.t));
        else if (x.o === 'ret') { prof--; const r = v(x.a); avisa('sai', r); pilha.pop(); return r; }
        else { const r = calc(x.o, v(x.a), v(x.b), x.t); if (r == null) erro('Divisão por zero.'); M[x.d] = r; }
      }
      prof--;
      return 0;
    }
    roda(F.main, []);
    return { saida, n };
  };

  /* ---------- Alocação de registradores (Chaitin-Briggs, seção 8.8) -- */
  CC.interferencia = function (cod, saidaProg, ps) {
    const B = CC.blocos(cod), V = CC.vivas(B, saidaProg), G = {};
    const no = v => { G[v] = G[v] || new Set(); return G[v]; };
    const liga = (a, b) => { if (a !== b) { no(a).add(b); no(b).add(a); } };
    cod.forEach(x => { usa(x).forEach(no); if (x.d) no(x.d); });
    B.forEach((b, i) => b.ins.forEach((x, k) => { if (x.d) V.porIns[i][k].forEach(v => { if (!(x.o === '=' && v === x.a)) liga(x.d, v); }); }));
    const ent = [...V.IN[0]]; ent.forEach((a, i) => ent.slice(i + 1).forEach(b => liga(a, b)));
    (ps || []).forEach(p => { no(p); ent.forEach(v => liga(p, v)); (ps || []).forEach(q => liga(p, q)); });
    return { G, B, V };
  };
  /* pref: pares ligados por cópia; se der, recebem a mesma cor, e a cópia some */
  CC.colore = function (G, k, custo, pref) {
    const viz = Object.fromEntries(Object.entries(G).map(([v, s]) => [v, new Set(s)])), pilha = [], passos = [];
    const vivos = new Set(Object.keys(G));
    const grau = v => [...viz[v]].filter(x => vivos.has(x)).length;
    while (vivos.size) {
      let v = [...vivos].find(x => grau(x) < k), otim = false;
      if (!v) { otim = true; v = [...vivos].sort((a, b) => (custo ? custo[a] : 1) / grau(a) - (custo ? custo[b] : 1) / grau(b))[0]; }
      passos.push({ ev: otim ? 'candidato' : 'empilha', v, grau: grau(v), vivos: [...vivos] });
      vivos.delete(v); pilha.push(v);
    }
    const cor = {}, derr = [], volta = [...pilha];
    while (volta.length) {
      const v = volta.pop(), us = new Set([...viz[v]].map(x => cor[x]).filter(x => x != null));
      let c = 0; while (us.has(c)) c++;
      const igual = pref && (pref[v] || []).map(x => cor[x]).find(x => x != null && !us.has(x));
      if (igual != null) c = igual;
      if (c < k) cor[v] = c; else derr.push(v);
      passos.push({ ev: c < k ? 'colore' : 'derrama', v, c: c < k ? c : null, usadas: [...us], cor: { ...cor }, derr: [...derr] });
    }
    return { cor, derr, pilha, passos };
  };

  /* Código para uma máquina de registradores; repete a coloração enquanto houver derrame */
  const OPM = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV', '%': 'MOD', neg: 'NEG', conv: 'CVT' }, OPR = { '<': 'BLT', '<=': 'BLE', '>': 'BGT', '>=': 'BGE', '==': 'BEQ', '!=': 'BNE' };
  CC.alvo = function (f, k) {
    if (k < 3) erro('São necessários pelo menos 3 registradores.');
    let cod = f.cod, cor, n = 0;
    const mem = new Set();
    for (let rod = 0; ; rod++) {
      const { G } = CC.interferencia(cod, [], f.ps.filter(p => !mem.has(p)));
      const custo = {}; Object.keys(G).forEach(v => { custo[v] = /^@/.test(v) ? 1e6 : 0; });
      cod.forEach(x => { usa(x).forEach(v => custo[v]++); if (x.d) custo[x.d]++; });
      const pref = {};
      cod.forEach(x => { if (x.o === '=' && ehVar(x.a)) { (pref[x.d] = pref[x.d] || []).push(x.a); (pref[x.a] = pref[x.a] || []).push(x.d); } });
      const r = CC.colore(G, k, custo, pref);
      if (!r.derr.length) { cor = r.cor; break; }
      if (rod > 40) erro('Não foi possível alocar com ' + k + ' registradores.');
      const S = new Set(r.derr.map(v => /^@/.test(v) ? Object.keys(G).filter(x => !/^@/.test(x)).sort((a, b) => custo[a] - custo[b])[0] : v).filter(Boolean));
      S.forEach(v => mem.add(v));
      cod = cod.flatMap(x => {
        const y = { ...x }, a = [], d = [], m = {};
        ['a', 'b'].forEach(c => { if (S.has(y[c])) { const v = y[c]; if (!m[v]) { m[v] = '@' + (++n); a.push({ o: 'ld', d: m[v], m: v }); } y[c] = m[v]; } });
        if (S.has(y.d)) { const t = '@' + (++n); d.push({ o: 'st', a: t, m: y.d }); y.d = t; }
        return [...a, y, ...d];
      });
    }
    const R = v => ehVar(v) ? 'R' + cor[v] : '#' + v, s = [];
    const { B, V } = CC.interferencia(cod, [], f.ps.filter(p => !mem.has(p)));
    f.ps.forEach((p, i) => { if (mem.has(p)) s.push(['LDA', 'RV', i], ['ST', p, 'RV']); else if (cor[p] != null) s.push(['LDA', 'R' + cor[p], i]); });
    let par = 0;
    B.forEach((b, i) => b.ins.forEach((x, j) => {
      if (x.o === 'rot') s.push([x.l + ':']);
      else if (x.o === 'ld') s.push(['LD', R(x.d), x.m]);
      else if (x.o === 'st') s.push(['ST', x.m, R(x.a)]);
      else if (x.o === '=') { if (R(x.d) !== R(x.a)) s.push([ehVar(x.a) ? 'MOV' : 'LD', R(x.d), R(x.a)]); }
      else if (x.o === 'goto') s.push(['BR', x.l]);
      else if (x.o === 'if') s.push([OPR[x.r], R(x.a), R(x.b), x.l]);
      else if (x.o === 'param') { s.push(['ARG', par++, R(x.a)]); }
      else if (x.o === 'call') {
        const salva = [...V.porIns[i][j]].filter(v => v !== x.d && cor[v] != null).map(v => 'R' + cor[v]);
        const us = [...new Set(salva)];
        us.forEach(r => s.push(['ST', 'sv' + r, r]));
        s.push(['CALL', x.f, x.n]); par -= x.n;
        us.forEach(r => s.push(['LD', r, 'sv' + r]));
        if (V.porIns[i][j].has(x.d)) s.push(['MOV', R(x.d), 'RV']);
      }
      else if (x.o === 'print') s.push(['OUT', R(x.a), x.t]);
      else if (x.o === 'ret') s.push(['RET', R(x.a)]);
      else s.push([OPM[x.o] + (x.t === 'float' && x.o !== 'conv' ? 'F' : ''), R(x.d), R(x.a), ...(x.b != null ? [R(x.b)] : [])]);
    }));
    return { n: f.n, cod: s, mem: [...mem], cor, regs: new Set(Object.values(cor)).size };
  };
  CC.txtM = x => x.length === 1 && /:$/.test(x[0]) ? x[0] : x[0] + ' ' + x.slice(1).filter((y, i) => !(x[0] === 'OUT' && i === 1)).join(', ');

  /* Executa o código de máquina; conta instruções e acessos à memória */
  CC.maquina = function (mods, max) {
    const F = Object.fromEntries(mods.map(f => [f.n, f])), saida = [];
    let n = 0, mem = 0, prof = 0, RV = 0;
    const args = [];
    const Rg = {};
    function roda(f, A) {
      if (++prof > 2000) erro('Estouro de pilha.');
      const M = {}, c = f.cod, L = {};
      c.forEach((x, i) => { if (/:$/.test(x[0])) L[x[0].slice(0, -1)] = i; });
      const v = a => a[0] === '#' ? +a.slice(1) : a === 'RV' ? RV : Rg[a] === undefined ? 0 : Rg[a];
      const g = (r, x) => { if (r === 'RV') RV = x; else Rg[r] = x; };
      for (let i = 0; i < c.length; i++) {
        const [o, a, b, d] = c[i];
        if (/:$/.test(o)) continue;
        if (++n > (max || 500000)) erro('Laço infinito?');
        if (o === 'LD') { if (b[0] === '#') g(a, +b.slice(1)); else { mem++; g(a, M[b] === undefined ? 0 : M[b]); } }
        else if (o === 'ST') { mem++; M[a] = v(b); }
        else if (o === 'LDA') { mem++; g(a, A[b]); }
        else if (o === 'MOV' || o === 'CVT') g(a, v(b));
        else if (o === 'ARG') { mem++; args[a] = args[a] || []; args.topo = args.topo || []; args.topo.push(v(b)); }
        else if (o === 'CALL') { const p = args.topo ? args.topo.splice(args.topo.length - b) : []; roda(F[a], p); }
        else if (o === 'OUT') saida.push(fmtV(v(a), b));
        else if (o === 'RET') { RV = v(a); prof--; return; }
        else if (o === 'BR') i = L[a];
        else if (o[0] === 'B') { const r = Object.keys(OPR).find(k => OPR[k] === o); if (rel(r, v(a), v(b))) i = L[d]; }
        else if (o.startsWith('NEG')) g(a, -v(b) || 0);
        else { const fl = o.length > 3, op = Object.keys(OPM).find(k => OPM[k] === o.slice(0, 3)), r = calc(op, v(b), v(d), fl ? 'float' : 'int'); if (r == null) erro('Divisão por zero.'); g(a, r); }
      }
      prof--;
    }
    roda(F.main, []);
    return { saida, n, mem };
  };

  /* Gerador simples com descritores de registradores e endereços (seção 8.6) */
  CC.gerador = function (ins, k, vivasFim) {
    const R = Array.from({ length: k }, () => new Set()), A = {}, s = [], passos = [];
    const nomes = new Set(ins.flatMap(x => [...usa(x), x.d].filter(Boolean)));
    nomes.forEach(v => { A[v] = new Set(ins.some(x => x.d === v) && !ins.slice(0, ins.findIndex(x => x.d === v) + 1).some(x => usa(x).includes(v)) ? [] : [v]); });
    const usoDepois = (v, i) => ins.slice(i + 1).findIndex(x => usa(x).includes(v) || x.d === v);
    const vivo = (v, i) => { for (const x of ins.slice(i + 1)) { if (usa(x).includes(v)) return true; if (x.d === v) return false; } return vivasFim.includes(v); };
    const solta = (r, i, proibe, novos) => { R[r].forEach(v => { if (vivo(v, i - 1) && !(proibe === v) && ![...A[v]].some(z => z !== 'R' + r)) { novos.push(['ST', v, 'R' + r]); A[v].add(v); } A[v].delete('R' + r); }); R[r].clear(); };
    const pega = (i, evita, d, novos) => {
      let r = R.findIndex((c, j) => !c.size && !evita.includes(j));
      if (r < 0) {
        const cand = R.map((c, j) => j).filter(j => !evita.includes(j));
        const custo = j => [...R[j]].filter(v => v !== d && vivo(v, i - 1) && ![...A[v]].some(z => z !== 'R' + j)).length;
        r = cand.sort((a, b) => custo(a) - custo(b) || Math.max(...[...R[b]].map(v => { const u = usoDepois(v, i - 1); return u < 0 ? 99 : u; })) - Math.max(...[...R[a]].map(v => { const u = usoDepois(v, i - 1); return u < 0 ? 99 : u; })))[0];
        solta(r, i, d, novos);
      }
      return r;
    };
    ins.forEach((x, i) => {
      const novos = [], us = [];
      const poe = a => {
        if (!ehVar(a)) return '#' + a;
        let r = R.findIndex(c => c.has(a));
        if (r < 0) { r = pega(i, us, null, novos); novos.push(['LD', 'R' + r, a]); R[r].add(a); A[a].add('R' + r); }
        us.push(r);
        return 'R' + r;
      };
      const a = poe(x.a), b = x.b != null ? poe(x.b) : null;
      if (x.d) {
        let r;
        if (x.o === '=' && ehVar(x.a)) r = +a.slice(1);
        else {
          const livre = us.find(j => [...R[j]].every(v => v === x.d || !vivo(v, i) || [...A[v]].some(z => z !== 'R' + j)));
          r = livre != null ? livre : pega(i, us.length < k ? us : [], x.d, novos);
          novos.push(x.o === '=' ? ['LD', 'R' + r, a] : [OPM[x.o], 'R' + r, a, ...(b != null ? [b] : [])]);
          R[r].forEach(v => A[v].delete('R' + r)); R[r].clear();
        }
        R.forEach((c, j) => { if (j !== r) c.delete(x.d); });
        R[r].add(x.d); A[x.d] = new Set(['R' + r]);
      }
      s.push(...novos);
      passos.push({ x, novos, R: R.map(c => [...c]), A: Object.fromEntries(Object.entries(A).map(([v, c]) => [v, [...c]])) });
    });
    const fim = [];
    vivasFim.forEach(v => { if (A[v] && A[v].size && !A[v].has(v)) { fim.push(['ST', v, [...A[v]][0]]); A[v].add(v); } });
    if (fim.length) { s.push(...fim); passos.push({ x: null, novos: fim, R: R.map(c => [...c]), A: Object.fromEntries(Object.entries(A).map(([v, c]) => [v, [...c]])) }); }
    return { cod: s, passos };
  };

  /* Números de Ershov (seção 8.10): registradores que uma expressão exige */
  CC.ershov = function (e) {
    if (e.k === 'un' || e.k === 'conv') { const a = CC.ershov(e.a); return { n: a.n, r: e.op || 'float', f: [a] }; }
    if (e.k !== 'bin') return { n: 1, r: e.k === 'num' ? String(e.v) : e.n, f: [] };
    const a = CC.ershov(e.a), b = CC.ershov(e.b);
    return { n: a.n === b.n ? a.n + 1 : Math.max(a.n, b.n), r: e.op, f: [a, b] };
  };

  /* Remendo (backpatching, seção 6.7) para uma expressão booleana */
  CC.remendo = function (txt) {
    const e = CC.expr(txt), q = [], passos = [], B = 100;
    const foto = (t, no, x) => passos.push({ t, no, cod: q.map(y => ({ ...y })), ...x });
    const remenda = (L, i) => L.forEach(k => { q[k - B].l = i; });
    const txtE = e => e.k === 'num' ? String(e.v) : e.k === 'id' ? e.n : e.k === 'un' ? e.op + txtE(e.a) : e.k === 'bin' ? `${txtE(e.a)} ${e.op} ${txtE(e.b)}` : erro('Use só comparações, &&, || e !.');
    (function val(e, topo) {
      if (e.k === 'bin' && (e.op === '&&' || e.op === '||')) {
        const a = val(e.a), M = B + q.length, b = val(e.b), ou = e.op === '||';
        const rem = ou ? a.f : a.v;
        remenda(rem, M);
        const r = ou ? { v: [...a.v, ...b.v], f: b.f } : { v: b.v, f: [...a.f, ...b.f] };
        foto(`${ou ? 'B → B₁ || M B₂' : 'B → B₁ && M B₂'}: remenda a lista ${ou ? 'falsa' : 'verdadeira'} de B₁ {${rem.join(', ')}} com M = ${M}; ${ou ? 'junta as listas verdadeiras' : 'junta as listas falsas'}.`, txtE(e), { ...r, rem });
        return r;
      }
      if (e.k === 'un' && e.op === '!') { const a = val(e.a), r = { v: a.f, f: a.v }; foto('B → !B₁: só troca as duas listas.', txtE(e), { ...r, rem: [] }); return r; }
      let c;
      if (e.k === 'bin' && NEG[e.op]) { txtE(e.a); txtE(e.b); c = `${txtE(e.a)} ${e.op} ${txtE(e.b)}`; }
      else if (e.k === 'id') c = e.n; else erro('Use comparações (a < b), nomes, &&, || e !.');
      const i = B + q.length;
      q.push({ t: `if ${c} goto`, l: null }, { t: 'goto', l: null });
      const r = { v: [i], f: [i + 1] };
      foto(`Comparação: gera dois desvios sem destino, nas linhas ${i} e ${i + 1}.`, c, { ...r, rem: [] });
      return r;
    })(e);
    const u = passos[passos.length - 1];
    return { passos, cod: q, v: u.v, f: u.f, base: B };
  };

  /* Compila um programa Mini inteiro, guardando o resultado de cada fase */
  CC.compila = function (src, k) {
    const L = CC.lex(src), P = CC.parse(L.t);
    const r = { toks: L.t, arv: P.prog, erros: [...L.erros, ...P.erros] };
    if (r.erros.length) return r;
    const S = CC.checa(P.prog);
    r.sem = S; r.erros.push(...S.erros);
    if (r.erros.length) return r;
    r.tac = CC.gera(S.prog);
    r.ot = CC.otimiza(r.tac);
    r.maq = r.ot.funcs.map(f => CC.alvo(f, k || 4));
    return r;
  };

  global.CC = CC;
  if (typeof module !== 'undefined' && module.exports) module.exports = CC;
})(typeof window !== 'undefined' ? window : this);
