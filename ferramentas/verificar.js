/* Confere o catálogo, os links internos, as conexões e as leituras.
   Uso:  node ferramentas/verificar.js      (sem dependências; sai com erro se algo falhar) */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..').replace(/\\/g, '/');
const erros = [], erro = (...a) => erros.push(a.join(' '));
const ler = f => fs.readFileSync(R + '/' + f, 'utf8');

// Carrega data.js e conexoes.js como o navegador faria.
const w = {};
new Function('window', ler('assets/js/data.js') + ';window.AH_DATA=AH_DATA')(w);
new Function('window', ler('assets/js/conexoes.js'))(w);
const D = w.AH_DATA.disciplinas, C = w.AH_CONEXOES;

const arquivos = new Set();
(function anda(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = d + '/' + e.name;
    e.isDirectory() ? anda(p) : arquivos.add(path.posix.relative(R, p));
  }
})(R);

// 1. Catálogo × arquivos × trilhas × README
const readme = ler('README.md');
let total = 0;
for (const d of D) {
  const pasta = `disciplinas/${d.slug}/topicos/`, ids = d.topicos.map(t => t.id);
  total += ids.length;
  const tem = [...arquivos].filter(f => f.startsWith(pasta) && f.endsWith('.html')).map(f => path.basename(f, '.html'));
  ids.filter(i => !tem.includes(i)).forEach(i => erro('sem página:', d.id + '/' + i));
  tem.filter(h => !ids.includes(h)).forEach(h => erro('página fora do catálogo:', d.id + '/' + h));
  if (d.trilhas) d.topicos.filter(t => !d.trilhas.some(x => x.id === t.trilha)).forEach(t => erro('trilha inexistente:', d.id + '/' + t.id));
  if (!readme.includes(`| ${d.nome} | ${ids.length} | \`${d.slug}\` |`)) erro('README: nome ou quantidade de tópicos desatualizada em', d.slug);
}

// 2. Conexões e leituras
C.erros.forEach(e => erro('conexoes.js:', e));
const ligados = new Set(C.pontes.flatMap(p => [p.de.id, p.para.id]));
for (const d of D) for (const t of d.topicos) {
  const id = d.id + '/' + t.id;
  if (!ligados.has(id)) erro('tópico sem conexão:', id);
  if (!C.leituras[id]) erro('tópico sem leitura comentada:', id);
}

// 3. Páginas: ids repetidos, data-topic, links e âncoras internas
for (const f of arquivos) {
  if (!f.endsWith('.html')) continue;
  const s = ler(f).replace(/<script\b[\s\S]*?<\/script>/g, m => m.slice(0, m.indexOf('>') + 1))
    .replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, '');
  const ids = [...s.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => erro('id repetido:', f, x));
  const dt = (s.match(/data-topic="([^"]+)"/) || [])[1];
  if (dt && !D.some(d => d.topicos.some(t => d.id + '/' + t.id === dt))) erro('data-topic inválido:', f, dt);
  for (const m of s.matchAll(/(?:href|src)="([^"]*)"/g)) {
    const u = m[1];
    if (/^(https?:|data:|mailto:|javascript:|\/)/.test(u) || u.includes('${')) continue;
    const [p, h] = u.split('#'), q = p.split('?')[0];
    if (!q) { if (h && !ids.includes(h)) erro('âncora quebrada:', f, u); continue; }
    let alvo = path.posix.normalize(path.posix.join(path.posix.dirname(f), decodeURIComponent(q)));
    if (alvo.endsWith('/')) alvo += 'index.html';
    if (!arquivos.has(alvo) && !fs.existsSync(R + '/' + alvo)) erro('link quebrado:', f, u);
  }
}

console.log(`${D.length} disciplinas, ${total} tópicos, ${C.pontes.length} conexões, ${Object.keys(C.leituras).length} listas de leitura.`);
if (erros.length) { console.error(erros.length + ' problema(s):\n- ' + erros.join('\n- ')); process.exit(1); }
console.log('Tudo certo.');
