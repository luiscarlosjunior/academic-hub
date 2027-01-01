/* =====================================================================
   Academic Hub — Biblioteca compartilhada
   Navegação, progresso do aluno, quiz declarativo, reveal-on-scroll e
   utilitários de canvas usados pelas animações de cada tópico.
   ===================================================================== */

(function (global) {
  'use strict';

  const AH = {};

  /* ------------------------------------------------------------------ */
  /* Caminho base (o site roda em subpasta no GitHub Pages)              */
  /* ------------------------------------------------------------------ */
  AH.root = function () {
    return document.documentElement.getAttribute('data-root') || './';
  };

  /* ------------------------------------------------------------------ */
  /* Armazenamento local (tolerante a navegação privada / bloqueios)     */
  /* ------------------------------------------------------------------ */
  const KEY = 'academic-hub:progresso';

  AH.getProgress = function () {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch (e) {
      return {};
    }
  };

  AH.setDone = function (key, done) {
    try {
      const p = AH.getProgress();
      if (done) p[key] = Date.now();
      else delete p[key];
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch (e) { /* silencioso: progresso é conveniência, não requisito */ }
  };

  AH.isDone = function (key) {
    return Object.prototype.hasOwnProperty.call(AH.getProgress(), key);
  };

  /* ------------------------------------------------------------------ */
  /* Catálogo                                                            */
  /* ------------------------------------------------------------------ */
  AH.disciplina = function (id) {
    return (global.AH_DATA ? global.AH_DATA.disciplinas : []).find(d => d.id === id || d.slug === id);
  };

  AH.topicoIndex = function (disciplina, topicoId) {
    return disciplina.topicos.findIndex(t => t.id === topicoId);
  };

  /* Número mostrado ao aluno. Os textos citam "tópico 8" pelo número do arquivo; ele é
     usado sempre que a ordem de leitura o respeita. Senão, conta-se dentro da trilha. */
  AH.numeroTopico = function (d, t) {
    const serie = k => d.topicos.filter(x => x.trilha === k);
    const nums = ts => ts.map(x => +(x.id.match(/^\d+/) || [NaN])[0]);
    const completa = ns => ns.every(x => !isNaN(x));
    const series = (d.trilhas ? d.trilhas.map(x => x.id) : [undefined]).map(k => nums(serie(k)));
    const emOrdem = series.filter(completa).every(ns => ns.every((x, i) => i === 0 || x > ns[i - 1]));
    const minha = serie(t.trilha), ns = nums(minha), i = minha.indexOf(t);
    return emOrdem && completa(ns) ? ns[i] : i + 1;
  };

  /* Transforma "tópico 8" do texto em link para o tópico 08 da mesma disciplina */
  AH.ligarCitacoes = function (d, atual) {
    const main = document.querySelector('main');
    if (!main) return;
    const w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
      acceptNode: n => /tópicos? \d/i.test(n.data) && !n.parentElement.closest('a,pre,code,script,button,h1,h2,svg,textarea,.ah-quiz,.lab') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const nos = [];
    while (w.nextNode()) nos.push(w.currentNode);
    nos.forEach(n => {
      if (/^\s*(de|da) [A-Z]/.test(n.data.split(/tópicos? [\d, e]+/i)[1] || '')) return;   /* cita outra disciplina */
      const s = document.createElement('span');
      s.innerHTML = n.data.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
        .replace(/tópicos? \d{1,2}(?:(?:, | e )\d{1,2})*/gi, m => m.replace(/\d{1,2}/g, k => {
          const t = d.topicos.find(x => x.id.startsWith(k.padStart(2, '0') + '-'));
          return t && t !== atual ? `<a href="${AH.topicUrl(d, t)}" title="${t.titulo}" class="ah-cita">${k}</a>` : k;
        }));
      n.replaceWith(...s.childNodes);
    });
  };

  AH.topicUrl = function (disciplina, topico) {
    return AH.root() + 'disciplinas/' + disciplina.slug + '/topicos/' + topico.id + '.html';
  };

  AH.progressoDisciplina = function (disciplina) {
    const done = disciplina.topicos.filter(t => AH.isDone(disciplina.id + '/' + t.id)).length;
    return { done: done, total: disciplina.topicos.length, pct: Math.round((done / disciplina.topicos.length) * 100) };
  };

  /* ------------------------------------------------------------------ */
  /* Cabeçalho global                                                    */
  /* ------------------------------------------------------------------ */
  AH.mountHeader = function (opts) {
    opts = opts || {};
    const root = AH.root();
    const el = document.getElementById('ah-header');
    if (!el) return;

    /* Disciplina atual (página de disciplina ou de tópico), para mostrar onde o aluno está */
    const discs = global.AH_DATA ? global.AH_DATA.disciplinas : [];
    const chave = document.body.getAttribute('data-disciplina') || (document.body.getAttribute('data-topic') || '').split('/')[0];
    const atual = discs.find(d => d.id === chave || d.slug === chave) || null;

    const itens = discs.map(d => {
      const p = AH.progressoDisciplina(d);
      const ativo = atual && atual.id === d.id;
      return `<a href="${root}disciplinas/${d.slug}/index.html" class="ah-menu-item${ativo ? ' is-active' : ''}"${ativo ? ' aria-current="page"' : ''}>
          <span class="ah-menu-ico"><i class="fa-solid ${d.icone}"></i></span>
          <span class="flex-1 min-w-0">
            <span class="block text-sm text-white">${d.nome}</span>
            <span class="block text-[11px] text-slate-400">${d.topicos.length} tópicos · ${p.done} concluído${p.done === 1 ? '' : 's'}</span>
          </span>
        </a>`;
    }).join('');

    /* Pular o cabeçalho com o teclado: o foco vai direto ao conteúdo */
    const main = document.querySelector('main');
    if (main && !main.id) main.id = 'conteudo';

    el.innerHTML = `
      <a href="#conteudo" class="ah-skip">Pular para o conteúdo</a>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <a href="${root}index.html" class="flex items-center gap-3 group shrink-0" aria-label="AcademicHub, página inicial">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition">
            <i class="fa-solid fa-graduation-cap text-white"></i>
          </div>
          <div class="leading-tight">
            <span class="font-bold text-base text-white block">Academic<span class="text-indigo-400">Hub</span></span>
            <span class="text-[11px] text-slate-400 hidden sm:block">Material interativo das disciplinas</span>
          </div>
        </a>
        <nav class="flex items-center gap-1" aria-label="Navegação principal">
          <a href="${root}index.html" class="ah-nav-link"><i class="fa-solid fa-house"></i><span class="hidden sm:inline">Início</span></a>
          <a href="${root}mapa.html" class="ah-nav-link"><i class="fa-solid fa-diagram-project"></i><span class="hidden sm:inline">Mapa</span></a>
          <details class="ah-menu" data-menu>
            <summary class="ah-nav-link cursor-pointer list-none" aria-haspopup="true">
              <i class="fa-solid ${atual ? atual.icone : 'fa-table-cells-large'} text-indigo-400"></i>
              <span class="max-w-[9rem] sm:max-w-none truncate">${atual ? atual.curto : 'Disciplinas'}</span>
              <i class="fa-solid fa-chevron-down text-[10px] text-slate-500"></i>
            </summary>
            <div class="ah-menu-panel" role="region" aria-label="Lista de disciplinas">
              <p class="px-3 pt-2 pb-1 text-[11px] uppercase tracking-wider text-slate-500 font-bold">Disciplinas (${discs.length})</p>
              ${itens}
              <a href="${root}index.html#disciplinas" class="ah-menu-all"><i class="fa-solid fa-table-cells-large"></i> Ver todas na página inicial</a>
            </div>
          </details>
          <button id="ah-tema" type="button" class="ah-nav-link" aria-pressed="false"></button>
        </nav>
      </div>`;

    /* Fecha o menu ao clicar fora ou apertar Esc (controle do usuário e saída fácil) */
    document.addEventListener('click', e => {
      el.querySelectorAll('details[open]').forEach(d => { if (!d.contains(e.target)) d.removeAttribute('open'); });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') el.querySelectorAll('details[open]').forEach(d => { d.removeAttribute('open'); d.querySelector('summary').focus(); });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Página de tópico: breadcrumb, sumário, progresso, anterior/próximo  */
  /* ------------------------------------------------------------------ */
  AH.mountTopic = function (disciplinaId, topicoId) {
    const d = AH.disciplina(disciplinaId);
    if (!d) return;
    const i = AH.topicoIndex(d, topicoId);
    if (i < 0) return;
    const t = d.topicos[i];
    const root = AH.root();
    /* Trilha do tópico: a numeração e a navegação anterior/próximo ficam dentro dela */
    const trilha = (d.trilhas || []).find(x => x.id === t.trilha) || null;
    const serie = d.topicos.filter(x => !t.trilha || x.trilha === t.trilha);
    const key = d.id + '/' + t.id;

    document.title = t.titulo + ' · ' + d.nome + ' · AcademicHub';

    /* --- Hero / cabeçalho do tópico ---------------------------------- */
    const hero = document.getElementById('ah-topic-hero');
    if (hero) {
      hero.innerHTML = `
        <nav class="flex items-center gap-2 text-xs text-slate-400 mb-5 flex-wrap">
          <a href="${root}index.html" class="hover:text-indigo-400 transition">Hub</a>
          <i class="fa-solid fa-chevron-right text-[9px] text-slate-600"></i>
          <a href="${root}disciplinas/${d.slug}/index.html" class="hover:text-indigo-400 transition">${d.nome}</a>
          <i class="fa-solid fa-chevron-right text-[9px] text-slate-600"></i>
          <span class="text-slate-300">${trilha ? trilha.nome + ' · ' : ''}Tópico ${String(AH.numeroTopico(d, t)).padStart(2, '0')}</span>
        </nav>
        <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-2xl text-white shadow-lg shadow-indigo-600/25 shrink-0">
              <i class="fa-solid ${t.icone}"></i>
            </div>
            <div>
              <h1 class="text-2xl sm:text-3xl font-bold text-white leading-tight mb-2">${t.titulo}</h1>
              <p class="text-slate-400 text-sm max-w-2xl leading-relaxed">${t.resumo}</p>
              <div class="flex flex-wrap items-center gap-2 mt-3">
                <span class="ah-badge"><i class="fa-solid fa-signal"></i>${t.nivel}</span>
                <span class="ah-badge ah-badge-slate"><i class="fa-regular fa-clock"></i>${t.minutos} min de leitura</span>
                ${trilha ? `<span class="ah-badge ah-badge-emerald">${trilha.nome}</span>` : ''}
                ${t.tags.map(tag => `<span class="ah-badge ah-badge-sky">${tag}</span>`).join('')}
              </div>
            </div>
          </div>
          <button id="ah-done-btn" class="ah-btn ah-btn-ghost shrink-0 ah-no-print">
            <i class="fa-regular fa-circle-check"></i><span>Marcar como concluído</span>
          </button>
        </div>`;

      const btn = document.getElementById('ah-done-btn');
      const paint = () => {
        const done = AH.isDone(key);
        btn.className = 'ah-btn shrink-0 ah-no-print ' + (done ? 'ah-btn-ok' : 'ah-btn-ghost');
        btn.innerHTML = done
          ? '<i class="fa-solid fa-circle-check"></i><span>Tópico concluído</span>'
          : '<i class="fa-regular fa-circle-check"></i><span>Marcar como concluído</span>';
      };
      btn.addEventListener('click', () => { AH.setDone(key, !AH.isDone(key)); paint(); });
      paint();
    }

    /* --- Sumário lateral gerado a partir das seções ------------------- */
    const toc = document.getElementById('ah-toc');
    if (toc) {
      const secs = Array.from(document.querySelectorAll('main section[id][data-toc]'));
      toc.innerHTML = secs.map(s =>
        `<a href="#${s.id}" data-toc-link="${s.id}"
            class="block px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-700/40 transition border-l-2 border-transparent">
           ${s.getAttribute('data-toc')}
         </a>`).join('');

      if ('IntersectionObserver' in global) {
        const io = new IntersectionObserver(entries => {
          entries.forEach(e => {
            if (!e.isIntersecting) return;
            toc.querySelectorAll('[data-toc-link]').forEach(a => {
              const on = a.getAttribute('data-toc-link') === e.target.id;
              a.classList.toggle('text-white', on);
              a.classList.toggle('bg-slate-700/40', on);
              a.style.borderLeftColor = on ? 'var(--ah-accent)' : 'transparent';
            });
          });
        }, { rootMargin: '-15% 0px -70% 0px' });
        secs.forEach(s => io.observe(s));
      }
    }

    /* --- Navegação anterior / próximo -------------------------------- */
    const nav = document.getElementById('ah-topic-nav');
    if (nav) {
      /* No fim de uma trilha, a leitura segue para a próxima trilha da disciplina */
      const ordem = d.trilhas ? d.trilhas.flatMap(x => d.topicos.filter(y => y.trilha === x.id)) : d.topicos;
      const o = ordem.findIndex(x => x.id === t.id);
      const prev = ordem[o - 1] || null;
      const next = ordem[o + 1] || null;
      const nomeTrilha = tp => {
        const x = tp.trilha !== t.trilha && (d.trilhas || []).find(y => y.id === tp.trilha);
        return x ? ' · trilha ' + x.nome : '';
      };
      const card = (tp, dir) => tp ? `
        <a href="${AH.topicUrl(d, tp)}" class="ah-card ah-card-hover p-4 flex items-center gap-3 ${dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''}">
          <i class="fa-solid fa-${dir === 'next' ? 'arrow-right' : 'arrow-left'} text-indigo-400"></i>
          <div class="min-w-0">
            <div class="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">${dir === 'next' ? 'Próximo tópico' : 'Tópico anterior'}${nomeTrilha(tp)}</div>
            <div class="text-sm text-white font-semibold truncate">${tp.titulo}</div>
          </div>
        </a>` : `<div class="hidden sm:block"></div>`;

      nav.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${card(prev, 'prev')}
          ${card(next, 'next')}
        </div>
        <div class="mt-4 text-center">
          <a href="${root}disciplinas/${d.slug}/index.html${trilha ? '?trilha=' + trilha.id : ''}" class="ah-btn ah-btn-ghost">
            <i class="fa-solid fa-list"></i> Todos os ${serie.length} tópicos${trilha ? ' de ' + trilha.nome : ' de ' + d.curto}
          </a>
        </div>`;
    }

    AH.ligarCitacoes(d, t);

    /* --- Rodapé ------------------------------------------------------- */
    AH.mountFooter();
  };

  /* ------------------------------------------------------------------ */
  /* Conexões entre temas e leituras comentadas (assets/js/conexoes.js)  */
  /* ------------------------------------------------------------------ */
  AH.carregarConexoes = function (pronto) {
    if (global.AH_CONEXOES) return pronto(global.AH_CONEXOES);
    const s = document.createElement('script');
    s.src = AH.root() + 'assets/js/conexoes.js';
    s.onload = () => pronto(global.AH_CONEXOES);
    document.head.appendChild(s);
  };

  AH.mountConexoes = function (key) {
    const main = document.querySelector('main');
    if (!main || !global.AH_DATA) return;
    if (!document.querySelector('link[href*="laboratorios.css"]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = AH.root() + 'assets/css/laboratorios.css';
      document.head.appendChild(l);
    }
    AH.carregarConexoes(C => {
      const url = x => AH.topicUrl(x.d, x.t);
      const antes = C.pontes.filter(p => p.para.id === key);
      const depois = C.pontes.filter(p => p.de.id === key);
      const ler = C.leituras[key] || [];

      const hero = document.getElementById('ah-topic-hero');
      if (hero && antes.length) {
        hero.insertAdjacentHTML('beforeend', `<p class="cx-antes"><strong>Ajuda ter visto antes:</strong> ${
          antes.slice(0, 4).map(p => `<a href="${url(p.de)}" title="${p.por}">${p.de.t.titulo}</a>`).join('<span aria-hidden="true">·</span>')}</p>`);
      }
      const item = (x, por, ico) => `<a class="cx-item" href="${url(x)}"><i class="fa-solid ${ico}"></i><b>${x.t.titulo} <small>· ${x.d.curto}</small></b><span>${por[0].toUpperCase() + por.slice(1)}.</span></a>`;
      const bloco = (titulo, ps, lado) => ps.length ? `<h3>${titulo}</h3></div><div class="cx-lista mt-3 mb-5">${ps.map(p => item(p[lado], p.por, p[lado].t.icone)).join('')}</div><div class="ah-prose">` : '';
      const sec = (id, toc, ico, corpo) => `<section id="${id}" data-toc="${toc}" class="ah-card p-6 sm:p-8"><h2 class="ah-h2 mb-3"><i class="fa-solid ${ico} text-indigo-400 mr-2"></i>${toc}</h2>${corpo}</section>`;

      const novas = [];
      if (antes.length || depois.length) novas.push(sec('conexoes', 'Conexões com outros temas', 'fa-diagram-project',
        `<div class="ah-prose"><p>Este assunto não vive sozinho. Veja de onde ele vem e onde volta a aparecer no curso, com o motivo de cada ligação.</p>${
          bloco('De onde vem', antes, 'de')}${bloco('Onde reaparece', depois, 'para')}<p><a href="${AH.root()}mapa.html?t=${encodeURIComponent(key)}" class="ah-cita">Ver este tema no mapa do conhecimento</a></p></div>`));
      if (ler.length) novas.push(sec('leituras', 'Leituras comentadas', 'fa-book-open-reader',
        `<div>${ler.map(r => `<div class="cx-ref"><a href="${r.url}" target="_blank" rel="noopener">${r.ref}</a>${r.livre ? '<span class="cx-sel">acesso livre</span>' : ''}<p><strong>${r.trecho[0].toUpperCase() + r.trecho.slice(1)}</strong>: ${r.para}.</p></div>`).join('')}</div>`));
      const ref = document.getElementById('referencias');
      const html = novas.join('');
      if (ref && ref.parentElement === main) ref.insertAdjacentHTML('beforebegin', html); else main.insertAdjacentHTML('beforeend', html);

      const toc = document.getElementById('ah-toc');
      if (toc) ['conexoes', 'leituras'].forEach(id => {
        const s = document.getElementById(id);
        if (!s) return;
        const a = document.createElement('a');
        a.href = '#' + id;
        a.className = 'block px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-700/40 transition border-l-2 border-transparent';
        a.textContent = s.dataset.toc;
        const r = toc.querySelector('[data-toc-link="referencias"]');
        if (r) r.before(a); else toc.appendChild(a);
      });
      if (location.hash === '#conexoes' || location.hash === '#leituras') document.querySelector(location.hash).scrollIntoView();
    });
  };

  /* ------------------------------------------------------------------ */
  /* Rodapé                                                              */
  /* ------------------------------------------------------------------ */
  AH.mountFooter = function () {
    const el = document.getElementById('ah-footer');
    if (!el) return;
    const root = AH.root();
    el.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p><i class="fa-solid fa-graduation-cap text-indigo-500 mr-1.5"></i>
           AcademicHub — material de apoio das disciplinas de graduação.</p>
        <div class="flex items-center gap-4">
          <a href="${root}index.html" class="hover:text-indigo-400 transition">Início</a>
          <a href="${(global.AH_DATA && global.AH_DATA.repositorio) || '#'}" target="_blank" rel="noopener"
             class="hover:text-indigo-400 transition"><i class="fa-brands fa-github mr-1"></i>Repositório das aulas</a>
        </div>
      </div>`;
  };

  /* ------------------------------------------------------------------ */
  /* Quiz declarativo                                                    */
  /*   <div class="ah-quiz" data-answer="2">                             */
  /*     <p class="ah-quiz-q">Pergunta…</p>                              */
  /*     <button class="ah-quiz-opt">A…</button>  (índice 0,1,2…)        */
  /*     <p class="ah-quiz-exp">Explicação exibida ao responder</p>      */
  /*   </div>                                                            */
  /* ------------------------------------------------------------------ */
  AH.initQuizzes = function (scope) {
    (scope || document).querySelectorAll('.ah-quiz').forEach(quiz => {
      if (quiz.dataset.ready) return;
      quiz.dataset.ready = '1';
      const answer = parseInt(quiz.getAttribute('data-answer'), 10);
      const opts = Array.from(quiz.querySelectorAll('.ah-quiz-opt'));
      const exp = quiz.querySelector('.ah-quiz-exp');
      if (exp) exp.style.display = 'none';

      /* Controle do usuário: depois de responder, é possível tentar de novo */
      const tentar = document.createElement('button');
      tentar.type = 'button';
      tentar.className = 'ah-btn ah-btn-ghost text-xs mt-3';
      tentar.innerHTML = '<i class="fa-solid fa-rotate-left"></i> Tentar de novo';
      tentar.hidden = true;
      quiz.appendChild(tentar);
      tentar.addEventListener('click', () => {
        delete quiz.dataset.answered;
        opts.forEach(o => o.classList.remove('locked', 'correct', 'wrong'));
        if (exp) exp.style.display = 'none';
        tentar.hidden = true;
      });

      opts.forEach((opt, idx) => {
        opt.addEventListener('click', () => {
          if (quiz.dataset.answered) return;
          quiz.dataset.answered = '1';
          opts.forEach((o, j) => {
            o.classList.add('locked');
            if (j === answer) o.classList.add('correct');
          });
          if (idx !== answer) opt.classList.add('wrong');
          if (exp) {
            exp.style.display = '';
            exp.classList.add('ah-reveal', 'visible');
          }
          tentar.hidden = false;
        });
      });
    });
  };

  /* ------------------------------------------------------------------ */
  /* Reveal on scroll                                                    */
  /* ------------------------------------------------------------------ */
  AH.initReveal = function (scope) {
    const els = (scope || document).querySelectorAll('.ah-reveal:not(.visible), .ah-draw:not(.visible)');
    if (!('IntersectionObserver' in global)) {
      els.forEach(e => e.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e, k) => {
        if (!e.isIntersecting) return;
        setTimeout(() => e.target.classList.add('visible'), k * 70);
        obs.unobserve(e.target);
      });
      /* Margem em vez de percentual: com threshold 0.12, uma seção mais alta
         que ~8 telas nunca atingia 12% visível e ficava escondida no celular. */
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    els.forEach(e => io.observe(e));
  };

  /* ------------------------------------------------------------------ */
  /* Abas simples: [data-tabs] > [data-tab="x"] / [data-panel="x"]       */
  /* ------------------------------------------------------------------ */
  AH.initTabs = function (scope) {
    (scope || document).querySelectorAll('[data-tabs]').forEach(group => {
      const tabs = Array.from(group.querySelectorAll('[data-tab]'));
      const panels = Array.from(group.querySelectorAll('[data-panel]'));
      const show = name => {
        tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-tab') === name));
        panels.forEach(p => p.classList.toggle('hidden', p.getAttribute('data-panel') !== name));
      };
      tabs.forEach(t => t.addEventListener('click', () => show(t.getAttribute('data-tab'))));
      if (tabs.length) show(tabs[0].getAttribute('data-tab'));
    });
  };

  /* ------------------------------------------------------------------ */
  /* Canvas utilitário (retina + resize)                                 */
  /* ------------------------------------------------------------------ */
  AH.canvas = function (id, draw) {
    const cv = typeof id === 'string' ? document.getElementById(id) : id;
    if (!cv) return null;
    const ctx = cv.getContext('2d');
    const api = { el: cv, ctx: ctx, w: 0, h: 0, draw: draw };

    /* skipDraw evita chamar o callback antes de o estado da página existir
       (o primeiro fit roda durante a construção, quando as variáveis do
       chamador ainda podem estar na zona morta temporal do let/const). */
    api.fit = function (skipDraw) {
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      const rect = cv.getBoundingClientRect();
      const cssH = parseFloat(getComputedStyle(cv).height) || rect.height || 320;
      api.w = rect.width || cv.parentElement.clientWidth;
      api.h = cssH;
      cv.width = Math.round(api.w * dpr);
      cv.height = Math.round(api.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (skipDraw !== true && typeof api.draw === 'function') api.draw(ctx, api.w, api.h);
    };

    api.clear = function (color) {
      ctx.clearRect(0, 0, api.w, api.h);
      if (color) { ctx.fillStyle = color; ctx.fillRect(0, 0, api.w, api.h); }
    };

    let to;
    global.addEventListener('resize', () => { clearTimeout(to); to = setTimeout(() => api.fit(), 120); });
    api.fit(true);
    return api;
  };

  /* Loop de animação que pausa sozinho quando sai da tela e volta quando reaparece
     (economiza bateria sem exigir que a página cuide disso). */
  AH.loop = function (el, step) {
    let raf = null, last = 0, running = false, pedido = false, visivel = true;

    const tick = ts => {
      const dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016;
      last = ts;
      step(dt, ts);
      raf = requestAnimationFrame(tick);
    };
    const roda = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(tick); } };
    const para = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = null; };

    const ctrl = {
      start() { pedido = true; if (visivel) roda(); },
      stop() { pedido = false; para(); },
      get running() { return running; }
    };

    if (el && 'IntersectionObserver' in global) {
      new IntersectionObserver(es => {
        es.forEach(e => {
          visivel = e.isIntersecting;
          if (!visivel) para();
          else if (pedido) roda();
        });
      }, { threshold: 0 }).observe(el);
    }
    return ctrl;
  };

  /* ------------------------------------------------------------------ */
  /* Diagramas UML em texto (Mermaid) — só roda se a página carregou a lib */
  /* ------------------------------------------------------------------ */
  AH.initMermaid = function () {
    if (!global.mermaid || !document.querySelector('.mermaid')) return;
    global.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'base',
      fontFamily: 'Inter, system-ui, sans-serif',
      themeVariables: {
        background: '#0b1220',
        primaryColor: '#1e293b',
        primaryTextColor: '#e2e8f0',
        primaryBorderColor: '#6366f1',
        secondaryColor: '#0f172a',
        tertiaryColor: '#020617',
        lineColor: '#94a3b8',
        textColor: '#e2e8f0',
        noteBkgColor: '#1e293b',
        noteTextColor: '#e2e8f0',
        noteBorderColor: '#a855f7',
        classText: '#e2e8f0',
        labelColor: '#e2e8f0'
      }
    });
    global.mermaid.run({ querySelector: '.mermaid' });
  };

  /* ------------------------------------------------------------------ */
  /* Passo a passo animado: código destacado linha a linha + explicação   */
  /*   <div class="ah-stepper">                                           */
  /*     <pre class="ah-code ah-stepper-code"><code>linhas…</code></pre> */
  /*     <script type="application/json" class="ah-steps">[{…}]</script>  */
  /*   </div>                                                             */
  /*   cada passo: {linha, titulo, texto, visual} (linha = -1 sem destaque)*/
  /* ------------------------------------------------------------------ */
  AH.initStepper = function (scope) {
    (scope || document).querySelectorAll('.ah-stepper').forEach(box => {
      if (box.dataset.ready) return;
      box.dataset.ready = '1';
      const codeEl = box.querySelector('.ah-stepper-code code');
      const dados = box.querySelector('script.ah-steps');
      if (!codeEl || !dados) return;

      let passos = [];
      try { passos = JSON.parse(dados.textContent); } catch (e) { return; }
      const linhas = codeEl.textContent.replace(/\n$/, '').split('\n');
      codeEl.innerHTML = linhas.map((l, i) =>
        `<span class="ah-code-line" data-n="${i}">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;') || ' '}</span>`).join('\n');

      const info = document.createElement('div');
      info.className = 'ah-stepper-info';
      info.setAttribute('aria-live', 'polite');
      info.innerHTML = `
        <div class="flex items-center justify-between gap-3 mb-2">
          <span class="ah-stepper-titulo text-sm font-bold text-white"></span>
          <span class="ah-stepper-contador text-xs text-slate-400 font-mono"></span>
        </div>
        <div class="ah-stepper-texto text-sm text-slate-300 leading-relaxed"></div>
        <div class="ah-stepper-visual mt-4"></div>`;
      const controles = document.createElement('div');
      controles.className = 'ah-stepper-controles';
      controles.innerHTML = `
        <button type="button" class="ah-btn ah-btn-ghost" data-acao="antes"><i class="fa-solid fa-backward-step"></i> Anterior</button>
        <button type="button" class="ah-btn ah-btn-primary" data-acao="depois">Próximo <i class="fa-solid fa-forward-step"></i></button>
        <button type="button" class="ah-btn ah-btn-ghost" data-acao="animar"><i class="fa-solid fa-play"></i> Animar</button>
        <button type="button" class="ah-btn ah-btn-ghost" data-acao="reiniciar"><i class="fa-solid fa-rotate-left"></i></button>`;
      box.appendChild(info);
      box.appendChild(controles);

      let atual = 0;
      let timer = null;
      const btnAnimar = () => controles.querySelector('[data-acao="animar"]');
      const pare = () => {
        if (timer) clearInterval(timer);
        timer = null;
        btnAnimar().innerHTML = '<i class="fa-solid fa-play"></i> Animar';
      };

      function mostrar(n) {
        atual = Math.max(0, Math.min(passos.length - 1, n));
        const p = passos[atual] || {};
        codeEl.querySelectorAll('.ah-code-line').forEach(el =>
          el.classList.toggle('active', Number(el.dataset.n) === p.linha));
        const linhaAtiva = codeEl.querySelector('.ah-code-line.active');
        if (linhaAtiva) linhaAtiva.scrollIntoView({ block: 'nearest' });
        info.querySelector('.ah-stepper-titulo').textContent = p.titulo || '';
        info.querySelector('.ah-stepper-contador').textContent = `passo ${atual + 1} de ${passos.length}`;
        info.querySelector('.ah-stepper-texto').innerHTML = p.texto || '';
        info.querySelector('.ah-stepper-visual').innerHTML = p.visual || '';
        controles.querySelector('[data-acao="antes"]').disabled = atual === 0;
        controles.querySelector('[data-acao="depois"]').disabled = atual === passos.length - 1;
      }

      controles.addEventListener('click', e => {
        const b = e.target.closest('[data-acao]');
        if (!b) return;
        const acao = b.getAttribute('data-acao');
        if (acao === 'animar') {
          if (timer) { pare(); return; }
          if (atual === passos.length - 1) mostrar(0);
          btnAnimar().innerHTML = '<i class="fa-solid fa-pause"></i> Pausar';
          timer = setInterval(() => {
            if (atual >= passos.length - 1) { pare(); return; }
            mostrar(atual + 1);
          }, 2200);
          return;
        }
        pare();
        if (acao === 'antes') mostrar(atual - 1);
        if (acao === 'depois') mostrar(atual + 1);
        if (acao === 'reiniciar') mostrar(0);
      });

      mostrar(0);
    });
  };

  /* ------------------------------ helpers --------------------------- */
  AH.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  AH.lerp = (a, b, t) => a + (b - a) * t;
  AH.rand = (a, b) => a + Math.random() * (b - a);
  AH.fmt = (v, d) => Number(v).toFixed(d === undefined ? 2 : d);

  AH.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  AH.arrow = function (ctx, x1, y1, x2, y2, color, head) {
    head = head || 8;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.4), y2 - head * Math.sin(a - 0.4));
    ctx.lineTo(x2 - head * Math.cos(a + 0.4), y2 - head * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill();
  };

  /* ------------------------------------------------------------------ */
  /* Guia de uso da página (ajuda e documentação sempre à mão)           */
  /* ------------------------------------------------------------------ */
  AH.mountGuia = function () {
    const primeira = document.querySelector('main section[data-toc]');
    if (!primeira || document.getElementById('ah-guia')) return;
    const guia = document.createElement('details');
    guia.id = 'ah-guia';
    guia.className = 'ah-guia ah-no-print';
    guia.innerHTML = `
      <summary><i class="fa-solid fa-circle-question text-indigo-400"></i> Como estudar esta página
        <span class="text-slate-500 text-xs font-normal">(3 passos, toque para ver)</span></summary>
      <ol>
        <li><strong>Leia a ideia</strong> e o exemplo do dia a dia antes da definição: o caso concreto vem primeiro.</li>
        <li><strong>Mexa na animação.</strong> Os botões e controles mostram o efeito de cada parâmetro. Use “zerar” ou “reiniciar” para voltar ao início.</li>
        <li><strong>Feche com o quiz</strong> e confira o Python: a saída real mostra o resultado de verdade, não só a fórmula.</li>
      </ol>
      <p class="text-xs text-slate-500">Dica: a tecla <kbd>Tab</kbd> percorre os controles e <kbd>Esc</kbd> fecha os menus.</p>`;
    primeira.parentNode.insertBefore(guia, primeira);
  };

  /* ------------------------------------------------------------------ */
  /* Voltar ao topo: sempre visível depois de rolar a página              */
  /* ------------------------------------------------------------------ */
  AH.mountTopo = function () {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ah-topo ah-no-print';
    b.setAttribute('aria-label', 'Voltar ao topo da página');
    b.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(b);
    const mostra = () => b.classList.toggle('is-visible', window.scrollY > 600);
    window.addEventListener('scroll', mostra, { passive: true });
    b.addEventListener('click', () => {
      const sem = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: sem ? 'auto' : 'smooth' });
    });
    mostra();
  };

  /* ------------------------------------------------------------------ */
  /* Boot automático                                                     */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* Tema claro/escuro: claro para projetor, escuro para estudo          */
  /* ------------------------------------------------------------------ */
  const TEMA_KEY = 'academic-hub:tema';

  AH.temaAtual = function () {
    try { return localStorage.getItem(TEMA_KEY) === 'light' ? 'light' : 'dark'; } catch (e) { return 'dark'; }
  };

  AH.aplicarTema = function (tema) {
    if (tema === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    const b = document.getElementById('ah-tema');
    if (!b) return;
    const claro = tema === 'light';
    b.innerHTML = `<i class="fa-solid ${claro ? 'fa-moon' : 'fa-sun'}"></i><span class="hidden sm:inline">${claro ? 'Escuro' : 'Claro'}</span>`;
    b.setAttribute('aria-pressed', claro ? 'true' : 'false');
    b.title = claro ? 'Voltar ao tema escuro' : 'Tema claro (ideal para projetor)';
  };

  AH.alternarTema = function () {
    const novo = AH.temaAtual() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(TEMA_KEY, novo); } catch (e) { /* navegação privada: vale só nesta página */ }
    AH.aplicarTema(novo);
  };

  /* ------------------------------------------------------------------ */
  /* Sumário recolhível: a coluna de tópicos some e o texto ocupa a tela */
  /* ------------------------------------------------------------------ */
  const SUMARIO_KEY = 'academic-hub:sumario';

  AH.initSidebar = function () {
    const toc = document.getElementById('ah-toc');
    if (!toc) return;
    const aside = toc.closest('aside');
    if (!aside || !aside.parentElement) return;
    const grade = aside.parentElement;
    grade.classList.add('ah-grade-topico');

    const recolher = document.createElement('button');
    recolher.type = 'button';
    recolher.className = 'ah-toc-btn';
    recolher.innerHTML = '<i class="fa-solid fa-angles-left"></i> Recolher sumário';
    const cabeca = aside.querySelector('p');
    if (cabeca) cabeca.parentNode.insertBefore(recolher, cabeca);
    else aside.prepend(recolher);

    const abrir = document.createElement('button');
    abrir.type = 'button';
    abrir.id = 'ah-toc-abrir';
    abrir.hidden = true;
    abrir.setAttribute('aria-label', 'Mostrar sumário dos tópicos');
    abrir.innerHTML = '<i class="fa-solid fa-list-ul"></i><span>Sumário</span>';
    document.body.appendChild(abrir);

    const aplicar = recolhido => {
      grade.classList.toggle('ah-toc-off', recolhido);
      abrir.hidden = !recolhido;
      try { localStorage.setItem(SUMARIO_KEY, recolhido ? 'recolhido' : 'aberto'); } catch (e) { /* ignora */ }
    };
    recolher.addEventListener('click', () => aplicar(true));
    abrir.addEventListener('click', () => { aplicar(false); recolher.focus(); });

    let guardado = null;
    try { guardado = localStorage.getItem(SUMARIO_KEY); } catch (e) { /* ignora */ }
    if (guardado === 'recolhido') aplicar(true);
  };

  AH.boot = function () {
    AH.mountHeader();
    AH.aplicarTema(AH.temaAtual());
    const bt = document.getElementById('ah-tema');
    if (bt) bt.addEventListener('click', AH.alternarTema);

    AH.initQuizzes();
    AH.initTabs();
    AH.initReveal();
    AH.mountFooter();
    const page = document.body.getAttribute('data-topic');
    AH.mountTopo();
    if (page) {
      const parts = page.split('/');
      AH.mountTopic(parts[0], parts[1]);
      AH.initSidebar();
      AH.mountGuia();
      AH.initReveal();
      AH.initMermaid();
      AH.mountConexoes(page);
    }
    AH.initStepper();
  };

  document.addEventListener('DOMContentLoaded', AH.boot);
  global.AH = AH;
})(window);
