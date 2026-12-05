/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Roda antes da primeira pintura: marca "com JS", aplica o tema salvo (ou o do sistema) sem piscar
   e resolve o idioma (PT padrão, EN, IT; salvo em localStorage 'italo-lang'). */
(function () {
  var d = document.documentElement, t = null, saved = null;
  d.classList.add('js');
  try { t = localStorage.getItem('italo-theme'); } catch (e) {}
  if (t !== 'light' && t !== 'dark') t = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  d.setAttribute('data-theme', t);

  var LANGS = { pt: 'pt-BR', en: 'en', it: 'it' };
  try { saved = localStorage.getItem('italo-lang'); } catch (e) {}
  if (!LANGS[saved]) saved = null;
  var mode = d.getAttribute('data-i18n'), lang = d.getAttribute('data-lang') || 'pt';
  if (mode === 'static') {
    // páginas públicas pré-geradas (/, /en/, /it/). Abrir /en/ ou /it/ vale como escolha do idioma;
    // na versão em português (padrão), quem já escolheu outro idioma vai para a versão dele.
    if (lang !== 'pt') { try { localStorage.setItem('italo-lang', lang); } catch (e) {} }
    else if (saved && saved !== 'pt') {
      var alt = document.querySelector('link[rel="alternate"][hreflang="' + LANGS[saved] + '"]');
      if (alt) { d.classList.add('i18n-wait'); location.replace(alt.getAttribute('data-rel') + location.hash); return; }
    }
  } else if (mode === 'dynamic') {
    lang = saved || 'pt';
    d.setAttribute('data-lang', lang); d.setAttribute('lang', LANGS[lang]);
  }
  if (lang !== 'pt') {
    if (mode === 'dynamic') d.classList.add('i18n-wait');
    var me = document.currentScript && document.currentScript.src;
    var s = document.createElement('script');
    s.src = me.replace(/init\.js(\?.*)?$/, 'i18n-' + lang + '.js$1');
    s.async = true; document.head.appendChild(s);
    setTimeout(function () { d.classList.remove('i18n-wait'); }, 2500); // nunca deixa a tela escondida
  }
})();
