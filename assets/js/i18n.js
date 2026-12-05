/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Idiomas: PT (padrão), EN, IT.
   - Páginas públicas: já vêm prontas em /en/ e /it/ (geradas no build, com hreflang). Aqui só se traduz o que o
     JavaScript cria depois (selo sazonal, "Você sabia?", mensagens de formulário).
   - Portal (entrar/ e app/): mesma página para os três idiomas; o texto é traduzido no navegador com o dicionário
     assets/js/i18n-<idioma>.js (gerado de _src/i18n/*.txt), inclusive o que o portal desenha depois.
   - Seletor PT · EN · IT: grava 'italo-lang' no localStorage. */
(function () {
  'use strict';
  var d = document.documentElement, LANG = d.getAttribute('data-lang') || 'pt', MODE = d.getAttribute('data-i18n');
  var ATTRS = ['aria-label', 'placeholder', 'title', 'alt', 'data-l'];
  var SKIP = 'script,style,svg,code,.secret,[data-no-i18n]';

  // seletor de idioma
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-lang-to]');
    if (!a) return;
    var to = a.getAttribute('data-lang-to');
    try { localStorage.setItem('italo-lang', to); } catch (err) {}
    if (MODE !== 'static') { e.preventDefault(); if (to !== LANG) location.reload(); }
  });
  if (MODE !== 'static') {
    document.querySelectorAll('[data-lang-to]').forEach(function (a) {
      if (a.getAttribute('data-lang-to') === LANG) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if (LANG === 'pt') return;

  var D = null, P = [], M = {};
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function date(s) {
    var m = /^(\d{1,2}) de (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)(, (\d\d:\d\d))?$/.exec(s);
    if (!m || !M[m[2]]) return null;
    return (LANG === 'en' ? M[m[2]] + ' ' + (+m[1]) : (+m[1]) + ' ' + M[m[2]]) + (m[4] ? ', ' + m[4] : '');
  }
  function tr(s) {
    if (!s) return s;
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    var r = date(s); if (r) return r;
    for (var i = 0; i < P.length; i++) {
      var m = P[i][0].exec(s);
      if (m) return P[i][1].replace(/\$(\d)/g, function (_, k) { return tr(m[+k] || ''); });
    }
    if (/^· /.test(s)) return '· ' + tr(s.slice(2));
    if (/ ·$/.test(s)) return tr(s.slice(0, -2)) + ' ·';
    if (s.indexOf(' · ') > 0) return s.split(' · ').map(tr).join(' · ');
    return s;
  }
  function trKeep(raw) {
    var t = norm(raw); if (!t) return null;
    var o = tr(t); if (o === t) return null;
    var lead = /^\s*/.exec(raw)[0], trail = /\s*$/.exec(raw)[0];
    return (lead ? ' ' : '') + o + (trail ? ' ' : '');
  }
  function doText(n) {
    var p = n.parentElement; if (!p || p.closest(SKIP)) return;
    var o = trKeep(n.nodeValue); if (o !== null) n.nodeValue = o;
  }
  function doEl(el) {
    if (el.closest(SKIP)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v) { var o = trKeep(v); if (o !== null) el.setAttribute(ATTRS[i], o.trim()); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    doEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }
  function start() {
    var X = window.ItaloI18nDict; if (!X || D) return;
    D = X.d; M = X.m || {};
    P = (X.p || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
    if (MODE === 'static') {
      document.querySelectorAll('.ss-chipwrap,.ss-menu-note,[data-season-toggle],[data-theme-toggle],.toast,dialog').forEach(walk);
    } else {
      walk(document.body);
      var t = document.querySelector('title'); if (t) { var o = trKeep(t.textContent); if (o) t.textContent = o.trim(); }
    }
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doEl(m.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    d.classList.remove('i18n-wait');
  }
  window.ItaloI18n = { tr: function (s) { return D ? tr(s) : s; }, lang: LANG };
  if (window.ItaloI18nDict) start(); else window.ItaloI18nReady = start;
})();
