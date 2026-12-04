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
})();
