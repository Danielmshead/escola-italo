/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Tela de entrada do portal: escolha do tipo de acesso, login de demonstração (sem senha real) e etapa de 2FA para a equipe. */
(function () {
  'use strict';
  var D = window.ItaloDemo; if (!D) return;
  var choose = document.getElementById('choose');
  var appUrl = '../app/';

  function show(id) {
    var any = false;
    ['familias', 'equipe'].forEach(function (p) {
      var el = document.getElementById('panel-' + p); if (!el) return;
      el.hidden = p !== id; if (p === id) any = true;
    });
    choose.hidden = any;
    if (any) { var f = document.getElementById(id + '-user'); if (f) f.focus({ preventScroll: true }); }
  }
  function fromHash() { var h = location.hash.replace('#', ''); show(h === 'familias' || h === 'equipe' ? h : ''); }
  window.addEventListener('hashchange', fromHash); fromHash();

  document.querySelectorAll('[data-door]').forEach(function (b) { b.addEventListener('click', function () { location.hash = b.dataset.door; }); });
  document.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { history.pushState('', '', location.pathname); show(''); }); });
  document.querySelectorAll('[data-forgot]').forEach(function (b) { b.addEventListener('click', function () { var m = b.parentNode.querySelector('[data-forgot-msg]'); if (m) m.hidden = false; }); });

  function enter(u) {
    D.setSession({ uid: u.id, as: null, since: new Date().toISOString() });
    D.log(u.name, 'Entrou no portal', '', 'Acesso de demonstração');
    location.href = appUrl;
  }
  document.querySelectorAll('[data-demo-role]').forEach(function (b) {
    b.addEventListener('click', function () { enter(D.user(D.DEMO_USER[b.dataset.demoRole])); });
  });

  document.querySelectorAll('[data-login]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var portal = f.dataset.login, err = f.querySelector('[data-login-err]');
      var u = D.byEmail(f.user.value);
      err.textContent = '';
      if (!f.user.value.trim() || !f.pass.value) { err.textContent = 'Preencha e-mail e senha.'; return; }
      if (!u) { err.textContent = 'E-mail não encontrado nos dados de exemplo. Use um dos acessos rápidos abaixo.'; return; }
      if (D.ROLES[u.role].portal !== portal) { err.textContent = 'Este e-mail é do outro tipo de acesso.'; return; }
      if (u.status === 'bloqueado') { err.textContent = 'Conta bloqueada. Procure a secretaria da escola.'; D.log('Sistema', 'Tentativa de acesso bloqueada', u.name, 'Conta bloqueada'); return; }
      if (u.status === 'pendente') { err.textContent = 'Primeiro acesso pendente: use o link do convite enviado por e-mail.'; return; }
      var otp = f.parentNode.querySelector('[data-otp]');
      if (otp) { f.hidden = true; otp.hidden = false; otp.dataset.uid = u.id; otp.querySelector('input').focus(); return; }
      enter(u);
    });
  });
  document.querySelectorAll('[data-otp]').forEach(function (f) {
    var ins = f.querySelectorAll('input');
    ins.forEach(function (inp, i) {
      inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
    });
    f.addEventListener('submit', function (e) { e.preventDefault(); var u = D.user(f.dataset.uid); if (u) enter(u); });
  });
})();
