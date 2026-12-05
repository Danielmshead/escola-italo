/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Decoração sazonal automática: escolhe o tema pela data (season-data.js) e desenha enfeites leves em SVG/CSS
   no cabeçalho, no Hero, no menu e nas bordas da tela. Tudo com position absolute/fixed: não empurra o layout.
   A pessoa só liga/desliga (botão ao lado do modo escuro, salvo no localStorage). Não escolhe o tema.
   Prévia escondida para capturas: ?tema=natal  (ou ?tema=off)  e  ?data=2027-02-08 para simular uma data. */
(function () {
  'use strict';
  var DATA = window.ItaloSeasonData; if (!DATA) return;
  var root = document.documentElement, KEY = 'italo-season';

  // ---------- datas
  function easter(y) { // algoritmo anônimo gregoriano (Meeus/Jones/Butcher)
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mo - 1, da);
  }
  function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
  function parseMD(s) { var p = s.split('-'); return +p[0] * 100 + +p[1]; }
  function sameOrBetween(d, a, b) { var t = d.getTime(); return t >= a.getTime() && t <= b.getTime(); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function match(r, d) {
    if (r.type === 'fixed') {
      var x = md(d), f = parseMD(r.from), t = parseMD(r.to);
      return f <= t ? (x >= f && x <= t) : (x >= f || x <= t);
    }
    if (r.type === 'easter') { var e = easter(d.getFullYear()); return sameOrBetween(d, addDays(e, r.from), addDays(e, r.to)); }
    if (r.type === 'nthSun') {
      var first = new Date(d.getFullYear(), r.month - 1, 1), sun = addDays(first, (7 - first.getDay()) % 7 + 7 * (r.n - 1));
      return sameOrBetween(d, addDays(sun, -r.before), sun);
    }
    return false;
  }
  function resolve(d) {
    var best = null;
    DATA.rules.forEach(function (r) { if (match(r, d) && (!best || r.prio > best.prio)) best = r; });
    return best ? best.id : null;
  }
  window.ItaloSeason = { resolve: resolve, easter: easter };

  // ---------- motivos SVG (24x24). a = cor principal, b = secundária
  function S(inner, cls) { return '<svg class="ss-ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + inner + '</svg>'; }
  var M = {
    sun: function (a, b) { return S('<circle cx="12" cy="12" r="4.5" fill="' + a + '"/><g stroke="' + a + '" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></g>'); },
    wave: function (a, b) { return S('<path d="M2 14c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" fill="none" stroke="' + b + '" stroke-width="2" stroke-linecap="round"/><path d="M2 19c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1" fill="none" stroke="' + a + '" stroke-width="2" stroke-linecap="round" opacity=".6"/>'); },
    leaf: function (a, b) { return S('<path d="M5 19C4 11 9 5 19 4c1 9-4 15-12 15z" fill="' + a + '"/><path d="M5 19c3-4 6-7 10-10" stroke="' + b + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>'); },
    flake: function (a) { return S('<g stroke="' + a + '" stroke-width="1.7" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2M3.6 10.2l3-1M20.4 13.8l-3 1M3.6 13.8l3 1M20.4 10.2l-3-1"/></g>'); },
    flower: function (a, b) { return S('<g fill="' + a + '"><circle cx="12" cy="6.5" r="3.6"/><circle cx="17.2" cy="10.3" r="3.6"/><circle cx="15.2" cy="16.5" r="3.6"/><circle cx="8.8" cy="16.5" r="3.6"/><circle cx="6.8" cy="10.3" r="3.6"/></g><circle cx="12" cy="12" r="2.6" fill="' + b + '"/>'); },
    star: function (a) { return S('<path d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" fill="' + a + '"/>'); },
    spark: function (a) { return S('<path d="M12 2l1.9 7.1L21 12l-7.1 1.9L12 22l-1.9-8.1L3 12l7.1-2.9z" fill="' + a + '"/>'); },
    ornament: function (a, b) { return S('<rect x="10" y="3" width="4" height="3" rx="1" fill="' + b + '"/><circle cx="12" cy="14" r="7.5" fill="' + a + '"/><path d="M5.5 12.5c4 2 9 2 13 0" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" fill="none"/>'); },
    tree: function (a, b) { return S('<path d="M12 2l5.5 7.5h-2.8L19 15.5H5l4.3-6H6.5z" fill="' + a + '"/><rect x="10.6" y="15.5" width="2.8" height="4.5" fill="' + b + '"/>'); },
    flag: function (a) { return S('<path d="M5 3h14l-7 15z" fill="' + a + '"/>'); },
    confetti: function (a, b, c) { return S('<rect x="3" y="4" width="4" height="2.4" rx="1" fill="' + a + '" transform="rotate(-20 5 5)"/><circle cx="16" cy="5" r="1.8" fill="' + b + '"/><rect x="13" y="13" width="4.5" height="2.4" rx="1" fill="' + c + '" transform="rotate(30 15 14)"/><circle cx="6" cy="16" r="2" fill="' + c + '"/><rect x="18" y="18" width="3.5" height="2.2" rx="1" fill="' + a + '"/><circle cx="11" cy="10" r="1.4" fill="' + a + '"/>'); },
    serpentine: function (a, b) { return S('<path d="M3 20c3-1 2-5 5-6s4 3 7 1 1-6 4-8 3 0 3 0" fill="none" stroke="' + a + '" stroke-width="2" stroke-linecap="round"/><path d="M2 8c2 0 3-3 6-3" fill="none" stroke="' + b + '" stroke-width="2" stroke-linecap="round"/>'); },
    egg: function (a, b) { return S('<path d="M12 2.5c4 0 7 6.5 7 11a7 7 0 0 1-14 0c0-4.5 3-11 7-11z" fill="' + a + '"/><path d="M5.6 12.5l2.4-1.6 2.4 1.6 2.4-1.6 2.4 1.6 2.4-1.6 1.2.8" stroke="' + b + '" stroke-width="1.5" fill="none"/>'); },
    triangle: function (a) { return S('<path d="M12 3l9 16H3z" fill="none" stroke="' + a + '" stroke-width="2" stroke-linejoin="round"/>'); },
    gear: function (a) { return S('<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" fill="none" stroke="' + a + '" stroke-width="1.8"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="' + a + '" stroke-width="2" stroke-linecap="round"/>'); },
    heart: function (a) { return S('<path d="M12 20.5s-7.5-4.6-9.3-9.2A5 5 0 0 1 12 7a5 5 0 0 1 9.3 4.3c-1.8 4.6-9.3 9.2-9.3 9.2z" fill="' + a + '"/>'); },
    rosette: function (a, b, c) { return S('<circle cx="12" cy="12" r="9" fill="' + a + '"/><circle cx="12" cy="12" r="6" fill="' + b + '"/><circle cx="12" cy="12" r="3" fill="' + c + '"/>'); },
    stocking: function (a, b) { return S('<path d="M9 2.5h6.5v9l3 3.5a3.3 3.3 0 0 1-5 4.3L9 15z" fill="' + a + '"/><rect x="8.5" y="2.5" width="7.5" height="3" rx="1" fill="' + b + '"/>'); },
    book: function (a, b) { return S('<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" fill="' + a + '"/><path d="M12 6v14" stroke="' + b + '" stroke-width="1.4"/>'); },
    tau: function (a) { return S('<path d="M5 5.5h14M12 5.5V21" stroke="' + a + '" stroke-width="2.6" stroke-linecap="round"/>'); },
    kite: function (a, b) { return S('<path d="M12 2l6 7-6 9-6-9z" fill="' + a + '"/><path d="M12 18c-1 2 1 2 0 4" stroke="' + b + '" stroke-width="1.5" fill="none" stroke-linecap="round"/>'); },
    balloon: function (a, b) { return S('<ellipse cx="12" cy="9" rx="5.5" ry="6.5" fill="' + a + '"/><path d="M12 15.5c-1 2 1 3 0 6" stroke="' + b + '" stroke-width="1.3" fill="none"/>'); },
    candle: function (a, b) { return S('<path d="M12 3c1.6 2.2 2.4 3.6 2.4 5a2.4 2.4 0 0 1-4.8 0c0-1.4.8-2.8 2.4-5z" fill="' + b + '"/><rect x="9.5" y="11" width="5" height="10" rx="1" fill="' + a + '"/>'); },
    bean: function (a, b) { return S('<ellipse cx="12" cy="12" rx="6" ry="8.5" fill="' + a + '" transform="rotate(25 12 12)"/><path d="M9.5 5.5c3 3-1 9 4 13" stroke="' + b + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>'); },
    araucaria: function (a, b) { return S('<path d="M12 6v15" stroke="' + b + '" stroke-width="1.6"/><path d="M4 9c3 1.6 5.5 1.6 8 0 2.5 1.6 5 1.6 8 0M2.5 13.5c3.5 1.8 6.5 1.8 9.5 0 3 1.8 6 1.8 9.5 0M7 5c1.8.9 3.3.9 5 0 1.7.9 3.2.9 5 0" stroke="' + a + '" stroke-width="2" fill="none" stroke-linecap="round"/>'); }
  };
  function motif(name, c, i) { var f = M[name] || M.star; return f(c[i % 3], c[(i + 1) % 3], c[(i + 2) % 3]); }

  // ---------- estado
  var params = new URLSearchParams(location.search);
  var preview = params.get('tema'), when = params.get('data');
  function enabled() {
    if (preview === 'off') return false;
    if (preview) return true;
    try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; }
  }
  function currentId() {
    if (preview && preview !== 'off' && DATA.themes[preview]) return preview;
    var d = new Date();
    if (when && /^\d{4}-\d{2}-\d{2}$/.test(when)) { var p = when.split('-'); d = new Date(+p[0], +p[1] - 1, +p[2]); }
    return resolve(d);
  }

  // ---------- desenho
  function clear() {
    document.querySelectorAll('.ss-node').forEach(function (n) { n.remove(); });
    root.removeAttribute('data-season'); root.classList.remove('ss-calm', 'ss-on');
  }
  function el(tag, cls, html) { var n = document.createElement(tag); n.className = 'ss-node ' + cls; if (html) n.innerHTML = html; n.setAttribute('aria-hidden', 'true'); return n; }
  function draw(id) {
    var t = DATA.themes[id]; if (!t) return;
    var c = t.c;
    root.setAttribute('data-season', id); root.classList.add('ss-on'); root.classList.toggle('ss-calm', !!t.calm);
    root.style.setProperty('--s1', c[0]); root.style.setProperty('--s2', c[1]); root.style.setProperty('--s3', c[2]);

    // 1) cabeçalho: fio com as cores do tema (ou bandeirinhas na festa junina)
    document.querySelectorAll('.nav, .topbar, .auth-top').forEach(function (h) {
      var strip = el('div', 'ss-strip');
      if (t.bunting) { var s = ''; for (var i = 0; i < 40; i++) s += motif('flag', c, i); strip.innerHTML = '<span class="ss-bunting">' + s + '</span>'; strip.classList.add('is-bunting'); }
      h.appendChild(strip);
    });
    // 2) marca: pequeno enfeite no canto do logotipo
    document.querySelectorAll('.brand-logo').forEach(function (b, i) { b.appendChild(el('span', 'ss-badge', motif(t.m[0], c, i))); });
    // 3) Hero / topo das páginas: motivos espalhados + selo (com "Você sabia?" quando houver)
    document.querySelectorAll('.hero, .page-hero, .auth').forEach(function (h) {
      var box = el('div', 'ss-scatter' + (t.quiet ? ' quiet' : ''));
      var n = t.quiet ? 2 : 7, html = '';
      for (var i = 0; i < n; i++) html += '<span class="ss-p ss-p' + i + '">' + motif(t.m[i % t.m.length], c, i) + '</span>';
      box.innerHTML = html; h.appendChild(box);
    });
    var anchor = document.querySelector('.hero-visual') || document.querySelector('.page-hero .wrap') || document.querySelector('.auth-head') || document.querySelector('.welcome');
    if (anchor) {
      var chipWrap = document.createElement('div'); chipWrap.className = 'ss-node ss-chipwrap';
      var fid = 'ss-fact-' + id;
      chipWrap.innerHTML = (t.fact ? '<button type="button" class="ss-chip" aria-expanded="false" aria-controls="' + fid + '">' : '<span class="ss-chip">') +
        '<span class="ss-chip-ic">' + motif(t.m[0], c, 0) + '</span><span>' + t.chip + '</span>' + (t.fact ? '<span class="ss-q">' + (t.factIt || 'Você sabia?') + '</span></button>' : '</span>') +
        (t.fact ? '<div class="ss-fact" id="' + fid + '" hidden><strong lang="' + (t.factIt === 'Curiosità' ? 'it' : 'pt-BR') + '">' + (t.factIt || 'Você sabia?') + '</strong><p>' + t.fact + '</p></div>' : '');
      anchor.appendChild(chipWrap);
      var btn = chipWrap.querySelector('button.ss-chip');
      if (btn) btn.addEventListener('click', function () { var f = document.getElementById(fid), o = f.hidden; f.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    }
    // 4) bordas da tela: duas colunas discretas (só em telas largas)
    if (!document.body.classList.contains('app-body')) ['l', 'r'].forEach(function (side, k) {
      var col = el('div', 'ss-edge ss-edge-' + side), h = '';
      var n = t.quiet ? 1 : 4;
      for (var i = 0; i < n; i++) h += '<span>' + motif(t.m[(i + k) % t.m.length], c, i + k) + '</span>';
      col.innerHTML = h; document.body.appendChild(col);
    });
    // 5) menu: nota no menu móvel e no menu lateral do portal
    document.querySelectorAll('.menu-cta, .side-foot').forEach(function (m) {
      var note = el('p', 'ss-menu-note', '<span class="ss-chip-ic">' + motif(t.m[0], c, 0) + '</span>' + t.name);
      note.removeAttribute('aria-hidden'); m.insertBefore(note, m.firstChild);
    });
  }

  function apply() {
    clear();
    var on = enabled(), id = on ? currentId() : null;
    if (id) draw(id);
    document.querySelectorAll('[data-season-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = on ? 'Desligar decorações de época' : 'Ligar decorações de época';
      b.setAttribute('aria-label', label); b.title = label + (id ? ' (' + DATA.themes[id].name + ')' : '');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-season-toggle]'); if (!b) return;
    var on = !enabled();
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (x) {}
    if (preview) { preview = on ? (preview === 'off' ? null : preview) : 'off'; }
    apply();
  });
  // o portal redesenha o conteúdo; reaplica o selo quando o painel de boas-vindas aparece
  window.ItaloSeason.apply = apply;
  apply();
})();
