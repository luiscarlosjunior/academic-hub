/* Testa os algoritmos de assets/js/compiladores.js.
   1) resultados conhecidos da literatura (Livro do Dragão, 2. ed.);
   2) programas sorteados: o código intermediário, o otimizado e o de máquina
      precisam imprimir o mesmo que o JavaScript calcula.
   Uso:  node ferramentas/testar-compiladores.js [quantidade] */
'use strict';
const CC = require('../assets/js/compiladores.js');
let n = 0;
const falhas = [];
const igual = (nome, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) falhas.push(`${nome}\n    obtido:   ${JSON.stringify(a)}\n    esperado: ${JSON.stringify(b)}`); };
const ord = s => [...s].sort().join(' ');

/* ---------------- Léxico ---------------- */
{
  const a = CC.thompson(CC.er('(a|b)*abb')), d = CC.subconjuntos(a), m = CC.minimiza(d);
  igual('Thompson de (a|b)*abb: 11 estados, 13 arcos', [a.n, a.tr.length], [11, 13]);
  igual('subconjuntos (fig. 3.35)', d.estados.map(e => e.nfa.join()), ['0,1,2,4,7', '1,2,3,4,6,7,8', '1,2,4,5,6,7', '1,2,4,5,6,7,9', '1,2,4,5,6,7,10']);
  igual('tabela do AFD (fig. 3.35)', CC.tabelaD(d).map(l => 'ABCDE'[l.a] + 'ABCDE'[l.b]), ['BC', 'BD', 'BC', 'BE', 'BC']);
  igual('minimização junta A e C (ex. 3.40)', m.estados.map(e => e.nome).sort(), ['AC', 'B', 'D', 'E']);
  /* autômatos contra o motor de expressões regulares do JavaScript */
  const ab = ['']; for (let i = 0; i < ab.length && ab[i].length < 6; i++) ab.push(ab[i] + 'a', ab[i] + 'b');
  for (const r of ['(a|b)*abb', 'a*b+', '(ab?)*', 'a(ba)*|b', '(a|b)(a|b)?', '((a*)*b)*', 'a+b*a?', '(a|)b', '[ab]a*']) {
    const d = CC.subconjuntos(CC.thompson(CC.er(r))), m = CC.minimiza(d), re = new RegExp('^(?:' + r + ')$');
    igual('linguagem de ' + r, ab.filter(w => CC.aceita(d, w).ok !== re.test(w) || CC.aceita(m, w).ok !== re.test(w)), []);
  }
  const L = CC.subconjuntos(CC.une([['IF', 'if'], ['ID', '[a-z][a-z0-9]*'], ['NUM', '[0-9]+'], ['REL', '<|<=|=='], ['ESP', ' +']]));
  igual('maior casamento e prioridade', CC.varre(L, 'if ifx <= 42<', ['ESP']).toks.map(t => t.t + ':' + t.v), ['IF:if', 'ID:ifx', 'REL:<=', 'NUM:42', 'REL:<']);
}

/* ---------------- Gramáticas ---------------- */
const G1 = 'E -> E + T | T\nT -> T * F | F\nF -> ( E ) | id';
const G2 = "E -> T E'\nE' -> + T E' | ε\nT -> F T'\nT' -> * F T' | ε\nF -> ( E ) | id";
{
  const g = CC.gram(G2), L = CC.ll1(g);
  igual('FIRST (ex. 4.30)', g.N.map(a => ord(L.F[a])), ['( id', '+ ε', '( id', '* ε', '( id']);
  igual('FOLLOW (ex. 4.30)', g.N.map(a => ord(L.W[a])), ['$ )', '$ )', '$ ) +', '$ ) +', '$ ) * +']);
  igual('LL(1) sem conflito (fig. 4.17)', L.conf, []);
  igual('elimina recursão à esquerda (ex. 4.17)', CC.txtG(CC.semRecursao(CC.gram(G1)).g), CC.txtG(g));
  igual('recursão indireta (ex. 4.20)', CC.txtG(CC.semRecursao(CC.gram('S -> A a | b\nA -> A c | S d | ε')).g), "S → A a | b\nA → b d A' | A'\nA' → c A' | a d A' | ε");
  const se = CC.fatora(CC.gram('S -> i E t S | i E t S e S | a\nE -> b')).g;
  igual('fatoração (ex. 4.22)', CC.txtG(se), "S → i E t S S' | a\nS' → ε | e S\nE → b");
  igual('"senão" pendente: conflito em M[S’, e] (fig. 4.18)', CC.ll1(se).conf, [["S'", 'e']]);
  igual('análise LL de id + id * id', CC.parseLL(g, CC.tokens(g, 'id + id * id')).ok, true);
  igual('análise LL rejeita id + * id', CC.parseLL(g, CC.tokens(g, 'id + * id')).ok, false);
  igual('recuperação termina e acha 1 erro', CC.parseLL(g, CC.tokens(g, 'id + * id'), { recupera: 1 }).erros.length, 1);
}
{
  const g = CC.gram(G1), s = CC.lr(g, 'SLR'), z = CC.lr(g, 'LR0');
  igual('LR(0) tem 12 estados (fig. 4.31)', s.E.length, 12);
  igual('a gramática de expressões não é LR(0), mas é SLR', [z.conf.length > 0, s.conf.length], [true, 0]);
  const p = CC.gram('S -> L = R | R\nL -> * R | id\nR -> L');
  igual('atribuição com ponteiro não é SLR (ex. 4.48)', CC.lr(p, 'SLR').conf.map(c => [c.t, c.tipo]), [['=', 'empilha-reduz']]);
  igual('mas é LALR, com 10 estados', [CC.lr(p, 'LALR').conf.length, CC.lr(p, 'LALR').E.length], [0, 10]);
  const c = CC.gram('S -> C C\nC -> c C | d');
  igual('S → CC: 10 estados LR(1) e 7 LALR (ex. 4.54 e 4.60)', [CC.lr(c, 'LR1').E.length, CC.lr(c, 'LALR').E.length], [10, 7]);
  const q = CC.gram('S -> a A d | b B d | a B e | b A e\nA -> c\nB -> c');
  igual('LR(1) que não é LALR (ex. 4.58)', [CC.lr(q, 'LR1').conf.length, [...new Set(CC.lr(q, 'LALR').conf.map(x => x.tipo))]], [0, ['reduz-reduz']]);
  const amb = CC.gram('E -> E + E | E * E | ( E ) | id');
  igual('gramática ambígua: 4 conflitos, resolvidos por precedência (seção 4.8)', [CC.lr(amb, 'SLR').conf.length, CC.lr(amb, 'SLR', [['esq', '+'], ['esq', '*']]).conf.length], [4, 0]);
  const val = a => a.f.length === 3 ? `(${val(a.f[0])}${a.f[1].r}${val(a.f[2])})` : 'i';
  const am = CC.lr(amb, 'SLR', [['esq', '+'], ['esq', '*']]);
  igual('precedência monta a árvore certa', val(CC.parseLR(am, ['id', '+', 'id', '*', 'id', '+', 'id']).arvore), '((i+(i*i))+i)');
  /* os quatro métodos aceitam as mesmas cadeias quando não há conflito */
  const ts = ['id', '+', '*', '(', ')']; let ws = [[]]; for (let i = 0; i < 5; i++) ws = ws.concat(ws.filter(w => w.length === i).flatMap(w => ts.map(t => [...w, t])));
  const ll = CC.gram(G2), M = ['SLR', 'LALR', 'LR1'].map(t => CC.lr(g, t));
  igual('LL, SLR, LALR e LR(1) concordam em ' + ws.length + ' cadeias', ws.filter(w => new Set([CC.parseLL(ll, w).ok, ...M.map(m => CC.parseLR(m, w).ok)]).size > 1), []);
}

/* ---------------- Fluxo de dados, laços, SSA ---------------- */
{
  const B = CC.blocos(CC.tac('i = m - 1\nj = n\na = u1\nL2: i = i + 1\nj = j - 1\nif i < j goto L4\na = u2\nL4: i = u3\nif i < a goto L2\nreturn a'));
  const A = CC.alcancam(B);
  igual('definições que alcançam (ex. 9.12)', [B.length, [...A.gen[1]], ord(A.kill[1]), ord(A.IN[1]), ord(A.IN[3])], [5, ['d4', 'd5'], 'd1 d2 d7', 'd1 d2 d3 d5 d6 d7', 'd3 d4 d5 d6']);
  const d = CC.dominadores(B);
  igual('dominadores imediatos', d.idom, [null, 0, 1, 1, 3]);
  igual('laço natural', CC.lacos(B, d).map(l => [l.cab, [...l.nos].sort()]), [[1, [1, 2, 3]]]);
  const S = CC.ssa(B), ds = S.B.flatMap(b => b.ins.map(x => x.d).filter(Boolean));
  igual('SSA: cada nome é definido uma vez', ds.length, new Set(ds).size);
}
{
  const D = CC.dag(CC.tac('a = b + c\nb = a - d\nc = b + c\nd = a - d'));
  igual('DAG do exemplo 8.10: b e d no mesmo nó', D.atual.b === D.atual.d && D.atual.c !== D.atual.a, true);
  igual('Ershov de (a-b)+e*(c+d)', CC.ershov(CC.expr('(a-b)+e*(c+d)')).n, 3);
  const r = CC.remendo('x < 100 || x > 200 && x != y');
  igual('remendo do exemplo 6.24', [r.cod.map(x => x.l), r.v, r.f], [[null, 102, 104, null, null, null], [100, 104], [103, 105]]);
}

/* ---------------- Mini: erros esperados ---------------- */
{
  const e = s => CC.compila(s).erros.map(x => x.fase[0] + x.l);
  igual('erros por fase', [e('int a = 1 @ 2;'), e('int a = ;\nint b = 2;\nprint(b'), e('int a = 1.5;\nb = 2;\nint a = 3;'), e('if (1) print(1);'), e('bool b = true + 1;')], [['l1', 's1'], ['s1', 's3'], ['s1', 's2', 's3'], ['s1'], ['s1']]);
}

/* ---------------- Programas sorteados ---------------- */
{
  let s = 20260101;
  const r = k => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % k; };
  const um = xs => xs[r(xs.length)];
  const Q = +process.argv[2] || 400;
  let pulados = 0, antes = 0, depois = 0;
  for (let t = 0; t < Q; t++) {
    let prof = 0, lacos = 0;
    const vs = ['a', 'b', 'c', 'd'], ro = [];
    const ei = k => k <= 0 ? um([...vs, ...vs, ...ro, String(r(20))]) : um([() => `(${ei(k - 1)} ${um(['+', '-', '*'])} ${ei(k - 1)})`, () => `(${ei(k - 1)} ${um(['/', '%'])} ${1 + r(7)})`, () => `f(${ei(k - 1)}, ${ei(k - 1)})`, () => `(-${ei(k - 1)})`, () => ei(0)])();
    const eb = k => k <= 0 ? `${ei(1)} ${um(['<', '<=', '>', '>=', '==', '!='])} ${ei(0)}` : um([() => `(${eb(k - 1)} && ${eb(k - 1)})`, () => `(${eb(k - 1)} || ${eb(k - 1)})`, () => `!(${eb(k - 1)})`, () => eb(0)])();
    const cm = () => {
      if (prof > 2) return `${um(vs)} = ${ei(1)} % 1000;`;
      prof++;
      const o = um([() => `${um(vs)} = ${ei(2)} % 1000;`, () => `${um(vs)} = ${ei(2)} % 1000;`, () => `print(${ei(1)});`, () => `if (${eb(1)}) { ${cm()} ${cm()} } else { ${cm()} }`, () => `if (${eb(1)}) ${cm()}`,
        () => { const i = 'i' + (++lacos); ro.push(i); const x = `{ int ${i} = 0; while (${i} < ${1 + r(5)}) { ${cm()} ${cm()} ${i} = ${i} + 1; } }`; ro.pop(); return x; },
        () => `{ bool z = ${eb(1)}; if (z) print(${um(vs)}); }`, () => `{ int a = ${ei(1)} % 50; b = a; }`, () => `x = x / 2 + ${ei(0)};`])();
      prof--; return o;
    };
    const src = `int f(int p, int q) { if (p > q) return p - q; ${r(2) ? 'int a = p * 2; return a + q;' : 'return p + q;'} }\nint a = ${r(9)}; int b = ${r(9)}; int c = ${r(9)}; int d = ${r(9)}; float x = 1.5;\n${Array.from({ length: 7 }, cm).join('\n')}\nprint(a); print(b); print(c); print(d); print(x);`;
    /* tradução direta para JavaScript: a referência independente */
    const js = e => e.k === 'num' ? String(e.v) : e.k === 'id' ? e.u : e.k === 'conv' ? js(e.a) : e.k === 'call' ? `${e.n}(${e.as.map(js)})` : e.k === 'un' ? `(${e.op}${js(e.a)})` : e.op === '/' && e.tp === 'int' ? `Math.trunc(${js(e.a)}/${js(e.b)})` : e.op === '&&' || e.op === '||' ? `(${js(e.a)}${e.op}${js(e.b)})` : `(${js(e.a)}${e.op}${js(e.b)})`;
    const jc = c => !c ? '' : c.k === 'decl' ? `let ${c.u}=${c.e ? js(c.e) : 0};` : c.k === 'atrib' ? `${c.u}=${js(c.e)};` : c.k === 'print' ? `P(${js(c.e)},'${c.e.tp}');` : c.k === 'bloco' ? `{${c.cs.map(jc).join('')}}` : c.k === 'if' ? `if(${js(c.c)}){${jc(c.a)}}else{${jc(c.b)}}` : c.k === 'while' ? `while(${js(c.c)}){${jc(c.a)}}` : c.k === 'return' ? `return ${js(c.e)};` : js(c.e) + ';';
    const c = CC.compila(src);
    if (c.erros.length) { falhas.push('não compilou: ' + JSON.stringify(c.erros) + '\n' + src); break; }
    const out = [], P = (v, t) => out.push(t === 'bool' ? String(!!v) : t === 'float' && Number.isInteger(v) ? v + '.0' : String(Number.isInteger(v) ? v + 0 : +v.toFixed(6)));
    new Function('P', c.sem.prog.funcs.map(f => `function ${f.n}(${f.ps.map(p => p.u)}){${f.corpo.cs.map(jc).join('')}}`).join('\n') + c.sem.prog.cs.map(jc).join('\n'))(P);
    if (out.some(x => /e|Inf|NaN/.test(x.replace('true', '').replace('false', '')))) { pulados++; continue; }
    const A = CC.executa(c.tac), O = CC.executa(c.ot.funcs), M = [3, 4, 8].map(k => CC.maquina(c.ot.funcs.map(f => CC.alvo(f, k))));
    const ruim = [['intermediário', A], ['otimizado', O], ...M.map((m, i) => ['máquina ' + [3, 4, 8][i], m])].find(([, x]) => x.saida.join() !== out.join());
    n++; antes += A.n; depois += O.n;
    if (O.n > A.n) { falhas.push('otimização piorou: ' + A.n + ' → ' + O.n + '\n' + src); break; }
    if (ruim) { falhas.push(`programa ${t}: ${ruim[0]} difere\n    obtido:   ${ruim[1].saida}\n    esperado: ${out}\n${src}`); break; }
    const sS = c.ot.funcs.flatMap(f => { const ds = CC.ssa(CC.blocos(f.cod)).B.flatMap(b => b.ins.map(x => x.d).filter(Boolean)); return ds.length === new Set(ds).size ? [] : [f.n]; });
    if (sS.length) { falhas.push('SSA repetiu nome em ' + sS); break; }
  }
  console.log(`${Q} programas sorteados (${pulados} pulados por estouro numérico); a otimização executa ${Math.round(100 - depois / antes * 100)}% menos instruções.`);
}

if (falhas.length) { console.error(`${falhas.length} falha(s):\n- ` + falhas.join('\n- ')); process.exit(1); }
console.log(n + ' verificações. Tudo certo.');
