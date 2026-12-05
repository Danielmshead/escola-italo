/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Site público: tema claro/escuro, menu móvel, animação de entrada, central de dúvidas, formulários de demonstração e mapa sob demanda.
   Os formulários NÃO enviam nada: é um modelo de demonstração. */
(function () {
  'use strict';
  var root = document.documentElement;

  // ---- tema: alterna e salva; se a pessoa nunca escolheu, segue o sistema
  function setTheme(t, save) {
    root.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem('italo-theme', t); } catch (e) {} }
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      b.setAttribute('aria-label', t === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro');
    });
  }
  setTheme(root.getAttribute('data-theme') || 'light', false);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-theme-toggle]');
    if (b) setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  if (window.matchMedia) {
    var mq = matchMedia('(prefers-color-scheme: dark)');
    var onChange = function (ev) { var saved = null; try { saved = localStorage.getItem('italo-theme'); } catch (e) {} if (!saved) setTheme(ev.matches ? 'dark' : 'light', false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }

  // ---- menu móvel
  var btn = document.querySelector('.nav-toggle'), menu = document.getElementById('menu');
  function closeMenu() { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menu'); }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); btn.focus(); } });
  }
  var nav = document.querySelector('[data-nav]');
  if (nav) {
    var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // ---- animação de entrada (só quando entra na tela; respeita "reduzir movimento")
  var els = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el, i) { el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms'; io.observe(el); });
  }

  // ---- central de dúvidas: busca + filtro por assunto
  var q = document.querySelector('[data-faq-search]');
  if (q) {
    var cat = '', items = document.querySelectorAll('[data-faq]'), empty = document.querySelector('[data-faq-empty]');
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var apply = function () {
      var term = norm(q.value.trim()), shown = 0;
      items.forEach(function (d) {
        var ok = (!cat || d.dataset.cat === cat) && (!term || norm(d.textContent).indexOf(term) > -1);
        d.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    };
    q.addEventListener('input', apply);
    document.querySelectorAll('[data-faq-cat]').forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.dataset.faqCat;
        document.querySelectorAll('[data-faq-cat]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
  }

  // ---- formulários de demonstração: valida no navegador e mostra confirmação simulada
  document.querySelectorAll('[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      f.querySelectorAll('input,select,textarea').forEach(function (el) {
        var err = document.getElementById(el.id + '-err'); if (!err) return;
        var msg = '';
        if (el.required && !el.value.trim()) msg = 'Preencha este campo.';
        else if (el.type === 'email' && el.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value)) msg = 'Confira o e-mail.';
        else if (el.type === 'tel' && el.value && el.value.replace(/\D/g, '').length < 10) msg = 'Informe o número com DDD.';
        err.textContent = msg; el.setAttribute('aria-invalid', msg ? 'true' : 'false');
        if (msg && !first) first = el;
      });
      var ok = f.querySelector('[data-ok]');
      if (first) { first.focus(); if (ok) ok.hidden = true; return; }
      if (ok) { ok.hidden = false; ok.focus && ok.setAttribute('tabindex', '-1'); ok.focus(); }
      f.reset();
    });
  });

  // ---- mapa: só carrega o OpenStreetMap quando a pessoa pedir
  document.querySelectorAll('[data-map]').forEach(function (box) {
    var b = box.querySelector('[data-load-map]'); if (!b) return;
    b.addEventListener('click', function () {
      var fr = document.createElement('iframe');
      fr.src = box.dataset.map.replace(/&amp;/g, '&');
      fr.title = 'Mapa com a localização da Escola Ítalo, Londrina';
      fr.loading = 'lazy'; fr.referrerPolicy = 'no-referrer';
      box.appendChild(fr);
    });
  });
})();
