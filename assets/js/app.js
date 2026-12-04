/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Escola Ítalo – protótipo de demonstração.
   Menu móvel, galeria ampliada e validação dos formulários (somente no navegador).
   IMPORTANTE: os formulários são DEMONSTRAÇÃO. Nenhum dado é enviado. Na versão real, o
   envio (fetch/POST) seria ligado a um serviço de formulários (por exemplo Formspree ou Netlify Forms)
   ou a um banco de dados/API da escola, com política de privacidade e proteção contra spam. */
(function () {
  'use strict';

  // ---- menu móvel
  var btn = document.querySelector('.nav-toggle'), menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  }

  // ---- galeria ampliada
  var lb = document.getElementById('lightbox');
  if (lb && lb.showModal) {
    var img = document.getElementById('lb-img');
    document.querySelectorAll('.g-btn').forEach(function (b) {
      b.addEventListener('click', function () { img.src = b.dataset.full; img.alt = b.dataset.alt; lb.showModal(); });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  // ---- mapa: só carrega o OpenStreetMap quando a pessoa pedir (privacidade e velocidade)
  document.querySelectorAll('[data-map]').forEach(function (box) {
    var b = box.querySelector('[data-load-map]'); if (!b) return;
    b.hidden = false;
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = box.dataset.map.replace(/&amp;/g, '&');
      f.title = 'Mapa com a localização da Escola Ítalo, Londrina';
      f.referrerPolicy = 'no-referrer';
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      box.textContent = ''; box.appendChild(f); box.classList.add('loaded');
    });
  });

  // ---- central de dúvidas: pesquisa e filtro por etapa (sem JS, todas as perguntas ficam visíveis)
  var tools = document.getElementById('help-tools');
  if (tools) {
    tools.hidden = false;
    var qEl = document.getElementById('faq-q'), items = [].slice.call(document.querySelectorAll('[data-faq]')),
        cats = [].slice.call(document.querySelectorAll('[data-cat]')), none = document.getElementById('faq-none'),
        count = document.getElementById('faq-count');
    var norm = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var apply = function () {
      var q = norm(qEl.value.trim()), st = (document.querySelector('input[name=faq-stage]:checked') || {}).value || 'todas', shown = 0;
      items.forEach(function (d) {
        var okStage = st === 'todas' || d.dataset.stage === 'todas' || d.dataset.stage === st;
        var okText = !q || norm(d.textContent).indexOf(q) > -1;
        d.hidden = !(okStage && okText); if (!d.hidden) shown++;
      });
      cats.forEach(function (c) { c.hidden = !c.querySelector('[data-faq]:not([hidden])'); });
      none.hidden = shown > 0;
      count.textContent = shown === 1 ? '1 dúvida encontrada.' : shown + ' dúvidas encontradas.';
    };
    qEl.addEventListener('input', apply);
    tools.addEventListener('change', apply);
    apply();
  }

  // ---- validação dos formulários (demonstração)
  var MSG = {
    required: 'Preencha este campo.',
    select: 'Escolha uma opção.',
    email: 'Informe um e-mail válido, por exemplo nome@email.com.',
    tel: 'Informe um telefone com DDD, por exemplo (43) 99999-9999.',
    check: 'É preciso concordar para continuar.',
    date: 'Informe uma data de nascimento válida.'
  };
  function validate(el) {
    var v = (el.value || '').trim(), m = '';
    if (el.type === 'checkbox') { if (el.required && !el.checked) m = MSG.check; }
    else if (el.required && !v) m = el.tagName === 'SELECT' ? MSG.select : MSG.required;
    else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) m = MSG.email;
    else if (v && el.type === 'tel' && (v.replace(/\D/g, '').length < 10 || v.replace(/\D/g, '').length > 13)) m = MSG.tel;
    else if (v && el.type === 'date') { var d = new Date(v), now = new Date(); if (isNaN(d) || d > now || d.getFullYear() < 2005) m = MSG.date; }
    var box = el.closest('[data-field]'), err = box.querySelector('.err');
    box.classList.toggle('invalid', !!m); err.textContent = m;
    if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    return !m;
  }
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    var fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (form.dataset.touched || el.value) validate(el); });
      el.addEventListener('input', function () { if (el.closest('[data-field]').classList.contains('invalid')) validate(el); });
      el.addEventListener('change', function () { if (el.closest('[data-field]').classList.contains('invalid')) validate(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.dataset.touched = '1';
      var first = null;
      fields.forEach(function (el) { if (!validate(el) && !first) first = el; });
      var ok = form.querySelector('.success');
      if (first) { ok.hidden = true; first.focus(); return; }
      // Aqui, na versão real: enviar os dados (fetch POST) a um serviço de formulários ou banco de dados.
      form.querySelectorAll('input:not([type=checkbox]), select, textarea').forEach(function (el) { el.value = ''; });
      form.querySelectorAll('input[type=checkbox]').forEach(function (el) { el.checked = false; });
      ok.hidden = false; ok.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // ---- revelar seções ao rolar (só se a pessoa não pediu menos movimento)
  var rv = document.querySelectorAll('[data-reveal]');
  if (rv.length) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { rv.forEach(function (el) { el.classList.add('in'); }); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      rv.forEach(function (el, i) { el.style.transitionDelay = ((i % 4) * 70) + 'ms'; io.observe(el); });
    }
  }

  // ================= PORTAL (demonstração: nada sai do navegador) =================
  var toast = document.getElementById('toast'), tt;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.hidden = false; clearTimeout(tt); tt = setTimeout(function () { toast.hidden = true; }, 4200); }
  document.querySelectorAll('[data-toast]').forEach(function (b) {
    b.addEventListener('click', function () {
      var need = b.dataset.need && document.getElementById(b.dataset.need);
      if (need && !need.checked) { say('Antes, confirme a autorização de uso de imagem.'); need.focus(); return; }
      say(b.dataset.toast);
    });
  });
  function pressGroup(btns, on) { btns.forEach(function (x) { x.setAttribute('aria-pressed', x === on ? 'true' : 'false'); }); }

  // Central de Comunicação: modelo, upload, formato, legenda e data → pré-visualização
  var igMedia = document.getElementById('ig-media'), ig = document.getElementById('ig');
  if (igMedia && ig) {
    var opts = document.querySelectorAll('.tpl-opt');
    opts.forEach(function (o) {
      o.addEventListener('click', function () { pressGroup(opts, o); igMedia.innerHTML = o.querySelector('.tpl').outerHTML; });
    });
    var up = document.getElementById('up-file'), lastUrl;
    if (up) up.addEventListener('change', function () {
      var f = up.files && up.files[0]; if (!f) return;
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(f);
      var el = document.createElement(f.type.indexOf('video') === 0 ? 'video' : 'img');
      el.src = lastUrl; if (el.tagName === 'VIDEO') { el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; } else { el.alt = 'Pré-visualização do arquivo enviado'; }
      igMedia.innerHTML = ''; igMedia.appendChild(el); pressGroup(opts, null);
      say('Arquivo carregado só no seu navegador (demonstração). Nada foi enviado.');
    });
    var fm = document.querySelectorAll('[data-format]');
    fm.forEach(function (b) { if (b.tagName !== 'BUTTON') return; b.addEventListener('click', function () { pressGroup(document.querySelectorAll('button[data-format]'), b); ig.dataset.format = b.dataset.format; }); });
    var cap = document.getElementById('cap'), capOut = document.getElementById('ig-cap'), capN = document.getElementById('cap-n');
    function syncCap() { capOut.textContent = cap.value; capN.textContent = cap.value.length.toLocaleString('pt-BR'); }
    if (cap) { cap.addEventListener('input', syncCap); syncCap(); }
    document.querySelectorAll('[data-tag]').forEach(function (t) { t.addEventListener('click', function () { if (cap.value.indexOf(t.dataset.tag) < 0) { cap.value = cap.value.replace(/\s*$/, '') + ' ' + t.dataset.tag; syncCap(); } }); });
    var dt = document.getElementById('dt'), hr = document.getElementById('hr'), when = document.getElementById('ig-when');
    function syncWhen() { var d = (dt.value || '').split('-'); when.textContent = (d.length === 3 ? d[2] + '/' + d[1] + '/' + d[0] : '—') + ' às ' + (hr.value || '—'); }
    if (dt && hr) { dt.addEventListener('input', syncWhen); hr.addEventListener('input', syncWhen); }
  }

  // Acervo seguro: pesquisa e filtro por tipo
  var acGrid = document.getElementById('ac-grid');
  if (acGrid) {
    var acQ = document.getElementById('ac-q'), acBtns = document.querySelectorAll('[data-ac]'), acType = 'todos';
    var items = acGrid.querySelectorAll('.ac-item'), acCount = document.getElementById('ac-count'), acNone = document.getElementById('ac-none');
    function norm(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function runAc() {
      var q = norm(acQ.value.trim()), n = 0;
      items.forEach(function (it) { var ok = (acType === 'todos' || it.dataset.type === acType) && (!q || norm(it.dataset.text).indexOf(q) >= 0); it.hidden = !ok; if (ok) n++; });
      acCount.textContent = n + (n === 1 ? ' item encontrado' : ' itens encontrados') + ' (amostra de exemplo)';
      acNone.hidden = n > 0;
    }
    acQ.addEventListener('input', runAc);
    acBtns.forEach(function (b) { b.addEventListener('click', function () { pressGroup(acBtns, b); acType = b.dataset.ac; runAc(); }); });
    runAc();
  }

  // Modelos: filtro por categoria
  var mdBtns = document.querySelectorAll('[data-md]');
  if (mdBtns.length) {
    var docs = document.querySelectorAll('.md-card');
    mdBtns.forEach(function (b) { b.addEventListener('click', function () { pressGroup(mdBtns, b); docs.forEach(function (d) { d.hidden = !(b.dataset.md === 'todos' || d.dataset.cat === b.dataset.md); }); }); });
  }

  // Painel: edição ao vivo da pré-visualização
  document.querySelectorAll('[data-bind]').forEach(function (inp) {
    var outs = document.querySelectorAll('[data-out="' + inp.dataset.bind + '"]');
    function sync() { outs.forEach(function (o) { o.textContent = inp.value; }); }
    inp.addEventListener('input', sync);
  });
  var notice = document.getElementById('pv-notice-on');
  if (notice) { var nb = document.getElementById('pv-notice'); notice.addEventListener('change', function () { nb.hidden = !notice.checked; }); }
  document.querySelectorAll('[data-photo]').forEach(function (r) {
    r.addEventListener('change', function () { var img = document.getElementById('pv-img'); if (img && r.checked) { img.src = r.dataset.photo; } });
  });
  var secs = document.querySelectorAll('.ed-sec');
  secs.forEach(function (b) { b.addEventListener('click', function () { secs.forEach(function (x) { x.removeAttribute('aria-current'); }); b.setAttribute('aria-current', 'true'); if (!b.dataset.main) say('Nesta demonstração, só o “Destaque da página inicial” pode ser editado.'); }); });
})();
