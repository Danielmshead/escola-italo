/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Portal de demonstração (área logada). Menu lateral gerado a partir da matriz de permissões: cada item só aparece
   se o perfil tiver nível de acesso no módulo. Rotas por hash (#/usuarios, #/usuarios/u3, #/permissoes...).
   Dados de exemplo no localStorage (ver portal-data.js). Nada sai do navegador. */
(function () {
  'use strict';
  var D = window.ItaloDemo; if (!D) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var view = $('#view'), dlg = $('#dlg');

  var ses = D.session();
  var real = ses && D.user(ses.uid);
  if (!real || real.status === 'bloqueado') { D.setSession(null); location.replace('../entrar/'); return; }

  function me() { return (ses.as && real.role === 'direcao') ? D.user(D.DEMO_USER[ses.as]) : real; }
  function role() { return me().role; }
  function lv(mod) { return D.level(role(), mod); }

  // ---------- utilidades de HTML
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n) { return '<svg class="ic" aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>'; }
  function ini(name) { var p = name.split(' '); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); }
  function av(u, cls) { return '<span class="av r-' + u.role + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + esc(ini(u.name)) + '</span>'; }
  function fmtDate(iso, withTime) {
    if (!iso) return 'Nunca';
    var d = new Date(iso), o = { day: '2-digit', month: 'short' };
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; }
    return d.toLocaleString('pt-BR', o).replace('.', '');
  }
  function rel(iso) {
    if (!iso) return 'Nunca';
    var days = Math.round((new Date().setHours(12) - new Date(iso).setHours(12)) / 864e5);
    return days <= 0 ? 'Hoje' : days === 1 ? 'Ontem' : 'Há ' + days + ' dias';
  }
  var ST = { ativo: ['Ativo', ''], bloqueado: ['Bloqueado', 'red'], pendente: ['Convite pendente', 'amber'], temporaria: ['Senha temporária', 'amber'] };
  function stTag(s) { var t = ST[s] || [s, 'gray']; return '<span class="tag ' + t[1] + '">' + t[0] + '</span>'; }
  function roleTag(r) { return '<span class="tag gray">' + esc(D.ROLES[r].name) + '</span>'; }
  function lvBadge(l, sc, btn, key) {
    var name = D.LEVELS[l];
    var inner = name + (sc ? '<span class="lv-scope">' + esc(sc) + '</span>' : '');
    if (btn) return '<button type="button" class="lv l' + l + '" data-cell="' + key + '" aria-label="' + esc(key.replace('.', ' · ')) + ': ' + name + '. Clique para mudar">' + name + '</button>' + (sc ? '<span class="lv-scope">' + esc(sc) + '</span>' : '');
    return '<span class="lv l' + l + '">' + name + '</span>' + (sc ? '<span class="lv-scope">' + esc(sc) + '</span>' : '');
  }
  function toast(msg) {
    var box = $('[data-toasts]'), t = document.createElement('div');
    t.className = 'toast'; t.innerHTML = ic('check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(t); setTimeout(function () { t.remove(); }, 4200);
  }
  function head(title, sub, actions) {
    return '<div class="view-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="view-actions">' + actions + '</div>' : '') + '</div>';
  }
  function openDialog(html, onSubmit) {
    dlg.innerHTML = '<form method="dialog" class="dlg-form">' + html + '</form>';
    var f = $('form', dlg);
    f.addEventListener('submit', function (e) {
      var sub = e.submitter;
      if (sub && sub.value === 'cancel') return;
      e.preventDefault();
      if (onSubmit && onSubmit(f) === false) return;
      dlg.close();
    });
    dlg.showModal();
    var first = $('input,textarea,select', dlg); if (first) first.focus();
  }

  // ---------- menu lateral (gerado pela matriz de permissões)
  function renderSide() {
    var r = role(), u = me(), groups = {}, order = [];
    D.MODULES.forEach(function (m) {
      var l = D.level(r, m.id); if (!l) return;
      if (!groups[m.group]) { groups[m.group] = []; order.push(m.group); }
      groups[m.group].push(m);
    });
    var cur = route().mod, html = '';
    order.forEach(function (g) {
      html += '<p class="side-group">' + esc(g) + '</p><ul>';
      groups[g].forEach(function (m) {
        var l = D.level(r, m.id);
        html += '<li><a href="#/' + m.id + '"' + (cur === m.id ? ' aria-current="page"' : '') + '>' + ic(m.icon) + '<span>' + esc(m.name) + '</span>' +
          (D.ROLES[r].portal === 'equipe' && m.id !== 'perfil' ? '<span class="lvl" title="Nível de acesso">' + D.LEVELS[l] + '</span>' : '') + '</a></li>';
      });
      html += '</ul>';
    });
    $('[data-side-nav]').innerHTML = html;
    var staff = D.ROLES[r].portal === 'equipe';
    $('[data-portal-name]').textContent = staff ? 'Portal da equipe' : 'Portal das famílias';
    $('[data-portal-badge]').classList.toggle('staff', staff);
    $('[data-role-name]').textContent = D.ROLES[r].name;
    var a = $('[data-me-av]'); a.className = 'av r-' + r; a.textContent = ini(u.name);
    $('[data-me-name]').textContent = u.name;
    $('[data-me-mail]').textContent = u.email;
    var sel = $('[data-viewas]'), wrap = sel.closest('.viewas');
    if (real.role === 'direcao') {
      wrap.hidden = false; sel.innerHTML = D.ROLE_ORDER.map(function (k) { return '<option value="' + k + '"' + (k === r ? ' selected' : '') + '>' + esc(D.ROLES[k].name) + (k === 'direcao' ? ' (você)' : '') + '</option>'; }).join('');
    } else { wrap.hidden = true; }
  }
  $('[data-viewas]').addEventListener('change', function (e) {
    ses.as = e.target.value === 'direcao' ? null : e.target.value; D.setSession(ses);
    toast(ses.as ? 'Visualizando como ' + D.ROLES[ses.as].name + ' (demonstração)' : 'De volta ao seu perfil');
    location.hash = '#/inicio'; render();
  });
  $('[data-logout]').addEventListener('click', function () { D.log(real.name, 'Saiu do portal'); D.setSession(null); location.href = '../entrar/'; });
  var side = $('#side'), scrim = $('[data-scrim]'), openBtn = $('[data-side-open]');
  function sideOpen(o) { side.classList.toggle('open', o); scrim.hidden = !o; openBtn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) { var a = $('a', side); if (a) a.focus(); } }
  openBtn.addEventListener('click', function () { sideOpen(true); });
  $('[data-side-close]').addEventListener('click', function () { sideOpen(false); openBtn.focus(); });
  scrim.addEventListener('click', function () { sideOpen(false); });
  side.addEventListener('click', function (e) { if (e.target.closest('a')) sideOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && side.classList.contains('open')) { sideOpen(false); openBtn.focus(); } });

  // ---------- rotas
  function route() {
    var p = location.hash.replace(/^#\/?/, '').split('/');
    return { mod: p[0] || 'inicio', arg: p[1] || '' };
  }
  var VIEWS = {};
  function render() {
    var r = route(), m = D.MODULES.filter(function (x) { return x.id === r.mod; })[0];
    renderSide();
    if (!m) { location.hash = '#/inicio'; return; }
    $('[data-tb-section]').textContent = m.group;
    $('[data-tb-title]').textContent = m.name;
    document.title = m.name + ' · Portal · Escola Ítalo (modelo de demonstração)';
    var banner = (ses.as && real.role === 'direcao') ? '<div class="notice warn">' + ic('eye') + '<span>Você está vendo o portal como <strong>' + esc(D.ROLES[role()].name) + '</strong> (' + esc(me().name) + '). As ações ficam registradas na auditoria. <button class="back" type="button" data-unview>Voltar ao meu perfil</button></span></div>' : '';
    if (!lv(m.id)) { view.innerHTML = banner + denied(m); }
    else { view.innerHTML = banner + VIEWS[m.id](r.arg); if (VIEWS[m.id].bind) VIEWS[m.id].bind(r.arg); }
    var uv = $('[data-unview]'); if (uv) uv.addEventListener('click', function () { ses.as = null; D.setSession(ses); render(); });
    view.focus({ preventScroll: true }); window.scrollTo(0, 0);
    if (window.ItaloSeason && window.ItaloSeason.apply) window.ItaloSeason.apply();
  }
  function denied(m) {
    return head('Sem acesso', '') + '<div class="panel panel-b"><div class="notice bad">' + ic('lock') + '<span>O perfil <strong>' + esc(D.ROLES[role()].name) + '</strong> não tem acesso a <strong>' + esc(m.name) + '</strong>. Na versão real, o servidor também bloqueia a requisição e registra a tentativa.</span></div></div>';
  }
  window.addEventListener('hashchange', render);

  // ---------- Início
  VIEWS.inicio = function () {
    var u = me(), r = role(), db = D.load(), staff = D.ROLES[r].portal === 'equipe', first = u.name.split(' ')[0];
    var users = db.users, kpis;
    if (r === 'direcao' || r === 'secretaria') {
      kpis = [['Usuários', users.length, 'users', 'no portal'], ['Bloqueados', users.filter(function (x) { return x.status === 'bloqueado'; }).length, 'lock', 'precisam de atenção', 'red'],
        ['Convites pendentes', users.filter(function (x) { return x.status === 'pendente'; }).length, 'mail', 'aguardando 1º acesso'], ['Comunicados', db.comunicados.length, 'bell', 'nos últimos 30 dias']];
    } else if (r === 'professor') {
      var mine = D.TURMAS.filter(function (t) { return t.teacher === u.name; });
      kpis = [['Minhas turmas', mine.length, 'school', 'neste ano'], ['Alunos', mine.reduce(function (a, t) { return a + t.n; }, 0), 'users', 'nas suas turmas'], ['Diários a fechar', 2, 'book', 'até sexta', 'red'], ['Próximos eventos', 3, 'cal', 'nesta semana']];
    } else {
      kpis = [['Comunicados novos', 2, 'bell', 'não lidos'], ['Próximo evento', 'Amanhã', 'cal', D.AGENDA[0].title], ['Frequência', '98%', 'check', 'no bimestre'], r === 'responsavel' ? ['Boletos em aberto', 1, 'card', 'vence em 6 dias', 'red'] : ['Média geral', '8,8', 'star', 'no bimestre']];
    }
    var k = '<div class="kpis">' + kpis.map(function (x) { return '<div class="kpi' + (x[4] ? ' ' + x[4] : '') + '">' + ic(x[2]) + '<small>' + esc(x[0]) + '</small><strong>' + esc(x[1]) + '</strong><span>' + esc(x[3]) + '</span></div>'; }).join('') + '</div>';
    var welcome = '<div class="welcome' + (staff ? ' staff' : '') + '"><span class="tag">' + esc(D.ROLES[r].name) + '</span><h2>Olá, ' + esc(first) + '.</h2><p>' + (staff ? 'Resumo da escola hoje. Seu menu mostra só o que o seu perfil pode acessar.' : 'Tudo da vida escolar' + (r === 'responsavel' ? ' do Pedro' : '') + ' em um só lugar.') + '</p></div>';
    var com = '<section class="panel"><div class="panel-h"><h2>Comunicados recentes</h2><a class="link-arrow" href="#/comunicados">Ver todos ' + ic('arrow') + '</a></div><ul class="list">' +
      db.comunicados.slice(0, 3).map(function (c) { return '<li><span class="t-ic">' + ic('bell') + '</span><div class="li-main"><strong>' + esc(c.title) + '</strong><small>' + esc(c.to) + ' · ' + rel(c.at) + '</small></div><span class="tag gray">' + esc(c.tag) + '</span></li>'; }).join('') + '</ul></section>';
    var ag = '<section class="panel"><div class="panel-h"><h2>Próximos dias</h2><a class="link-arrow" href="#/agenda">Agenda ' + ic('arrow') + '</a></div><ul class="list">' + agendaItems(4) + '</ul></section>';
    var extra = '';
    if (r === 'direcao') extra = '<section class="panel"><div class="panel-h"><h2>Atividade recente</h2><a class="link-arrow" href="#/auditoria">Auditoria ' + ic('arrow') + '</a></div><ul class="list audit">' + db.audit.slice(0, 5).map(auditLi).join('') + '</ul></section>';
    if (r === 'secretaria') extra = '<section class="panel"><div class="panel-h"><h2>Atalhos</h2></div><div class="panel-b view-actions"><a class="btn btn-primary btn-sm" href="#/usuarios/novo">' + ic('user-plus') + ' Novo usuário</a><a class="btn btn-ghost btn-sm" href="#/usuarios">' + ic('users') + ' Usuários</a><a class="btn btn-ghost btn-sm" href="#/permissoes">' + ic('matrix') + ' Permissões</a></div></section>';
    return welcome + k + '<div class="grid2">' + com + '<div class="grid2-col">' + ag + extra + '</div></div>';
  };
  function agendaItems(n) {
    return D.AGENDA.slice(0, n).map(function (a) {
      var d = new Date(); d.setDate(d.getDate() + a.d);
      return '<li><span class="date"><b>' + d.getDate() + '</b><small>' + d.toLocaleString('pt-BR', { month: 'short' }).replace('.', '') + '</small></span><div class="li-main"><strong>' + esc(a.title) + '</strong><small>' + esc(a.t) + ' · ' + esc(a.to) + '</small></div></li>';
    }).join('');
  }
  function auditLi(a) { return '<li><span class="t-ic">' + ic('history') + '</span><div class="li-main"><strong>' + esc(a.action) + (a.target ? ' · ' + esc(a.target) : '') + '</strong><small>' + esc(a.actor) + ' · ' + fmtDate(a.at, true) + (a.detail ? ' · ' + esc(a.detail) : '') + '</small></div></li>'; }

  // ---------- Comunicados
  VIEWS.comunicados = function () {
    var db = D.load(), can = lv('comunicados') >= 2;
    return head('Comunicados', 'Escopo do seu perfil: ' + esc(D.scope(role(), 'comunicados') || 'geral') + '.', can ? '<button class="btn btn-primary btn-sm" type="button" data-new-com>' + ic('plus') + ' Novo comunicado</button>' : '') +
      '<section class="panel"><ul class="list">' + db.comunicados.map(function (c) {
        return '<li><span class="t-ic">' + ic('bell') + '</span><div class="li-main"><strong>' + esc(c.title) + '</strong><small>' + esc(c.text) + '</small><small> · ' + esc(c.to) + ' · por ' + esc(c.by) + ' · ' + fmtDate(c.at) + '</small></div><span class="tag gray">' + esc(c.tag) + '</span></li>';
      }).join('') + '</ul></section>';
  };
  VIEWS.comunicados.bind = function () {
    var b = $('[data-new-com]'); if (!b) return;
    b.addEventListener('click', function () {
      openDialog('<div class="dlg-b"><h2>Novo comunicado</h2><div class="field"><label for="c-t">Título</label><input id="c-t" name="t" required></div><div class="field"><label for="c-x">Mensagem</label><textarea id="c-x" name="x" required></textarea></div><div class="field"><label for="c-to">Para</label><select id="c-to" name="to"><option>Toda a escola</option><option>Educação Infantil</option><option>3º ano A</option><option>5º ano</option></select></div><p class="demo-note">' + ic('spark') + ' Na versão real, sai por e-mail e notificação no celular.</p></div><div class="dlg-f"><button class="btn btn-ghost btn-sm" value="cancel">Cancelar</button><button class="btn btn-primary btn-sm" value="ok">Publicar</button></div>', function (f) {
        if (!f.t.value.trim() || !f.x.value.trim()) { toast('Preencha título e mensagem.'); return false; }
        var db = D.load();
        db.comunicados.unshift({ id: 'c' + Date.now(), title: f.t.value.trim(), text: f.x.value.trim(), to: f.to.value, by: me().name, at: new Date().toISOString(), tag: 'Aviso' });
        D.save(); D.log(me().name, 'Comunicado publicado', f.t.value.trim(), f.to.value); toast('Comunicado publicado (demonstração).'); render();
      });
    });
  };

  // ---------- Agenda
  VIEWS.agenda = function () { return head('Agenda', 'Escopo: ' + esc(D.scope(role(), 'agenda')) + '.') + '<section class="panel"><ul class="list">' + agendaItems(99) + '</ul></section>'; };

  // ---------- Boletim e diário
  var ALUNOS_EX = ['Ana Exemplo', 'Bia Modelo', 'Caio Teste', 'Davi Fictício', 'Eva Exemplo', 'Pedro Exemplo'];
  VIEWS.notas = function () {
    var r = role();
    if (r === 'responsavel' || r === 'aluno') {
      return head('Boletim', (r === 'responsavel' ? 'Pedro Exemplo · 3º ano A' : '3º ano A') + ' · <span class="tag demo">Dados de exemplo</span>') +
        '<section class="panel"><div class="tbl-wrap"><table class="tbl cards-sm"><thead><tr><th>Disciplina</th><th>1º bim.</th><th>2º bim.</th><th>3º bim.</th><th>4º bim.</th><th>Frequência</th></tr></thead><tbody>' +
        D.BOLETIM.map(function (b) { return '<tr><td data-l="Disciplina"><strong>' + esc(b.m) + '</strong></td>' + b.b.map(function (n, i) { return '<td data-l="' + (i + 1) + 'º bim." class="grade">' + (n == null ? '<span class="muted">–</span>' : n.toFixed(1).replace('.', ',')) + '</td>'; }).join('') + '<td data-l="Frequência"><div class="bar" title="' + b.f + '%"><i class="w' + Math.round(b.f / 5) * 5 + '"></i></div><small>' + b.f + '%</small></td></tr>'; }).join('') +
        '</tbody></table></div></section>';
    }
    var edit = lv('notas') >= 2;
    return head('Diário de classe', '3º ano A · Matemática · 2º bimestre · <span class="tag demo">Dados de exemplo</span>', edit ? '<button class="btn btn-primary btn-sm" type="button" data-save-notes>' + ic('check') + ' Salvar diário</button>' : '<span class="tag gray">Somente consulta</span>') +
      '<section class="panel"><div class="tbl-wrap"><table class="tbl cards-sm"><thead><tr><th>Aluno</th><th>Presença hoje</th><th>Nota</th><th>Observação</th></tr></thead><tbody>' +
      ALUNOS_EX.map(function (n, i) {
        return '<tr><td data-l="Aluno"><div class="u-cell"><span class="av r-aluno" aria-hidden="true">' + ini(n) + '</span><strong>' + esc(n) + '</strong></div></td><td data-l="Presença"><label class="switch"><span class="sr">Presença de ' + esc(n) + '</span><input type="checkbox"' + (i !== 3 ? ' checked' : '') + (edit ? '' : ' disabled') + '></label></td><td data-l="Nota"><input class="input" type="text" inputmode="decimal" aria-label="Nota de ' + esc(n) + '" value="' + ['8,5', '9,0', '7,5', '8,0', '9,5', '8,0'][i] + '"' + (edit ? '' : ' disabled') + '></td><td data-l="Obs."><input class="input" type="text" aria-label="Observação sobre ' + esc(n) + '"' + (edit ? '' : ' disabled') + '></td></tr>';
      }).join('') + '</tbody></table></div></section>';
  };
  VIEWS.notas.bind = function () { var b = $('[data-save-notes]'); if (b) b.addEventListener('click', function () { D.log(me().name, 'Diário salvo', '3º ano A', 'Matemática · 2º bimestre'); toast('Diário salvo (demonstração).'); }); };

  // ---------- Turmas
  VIEWS.turmas = function () {
    var r = role(), u = me(), list = r === 'professor' ? D.TURMAS.filter(function (t) { return t.teacher === u.name; }) : D.TURMAS;
    return head('Turmas', 'Escopo: ' + esc(D.scope(r, 'turmas')) + '.') + '<section class="panel"><div class="tbl-wrap"><table class="tbl cards-sm"><thead><tr><th>Turma</th><th>Professor(a)</th><th>Turno</th><th>Alunos</th></tr></thead><tbody>' +
      list.map(function (t) { return '<tr><td data-l="Turma"><strong>' + esc(t.name) + '</strong></td><td data-l="Professor(a)">' + esc(t.teacher) + '</td><td data-l="Turno">' + esc(t.turno) + '</td><td data-l="Alunos">' + t.n + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  };

  // ---------- Financeiro (sem valores: é um modelo)
  VIEWS.financeiro = function () {
    var r = role();
    if (r === 'responsavel') {
      return head('Financeiro', 'Boletos da família · <span class="tag demo">Dados de exemplo</span>') + '<section class="panel"><ul class="list">' + D.BOLETOS.map(function (b) {
        return '<li><span class="t-ic' + (b.st === 'aberto' ? ' red' : '') + '">' + ic('card') + '</span><div class="li-main"><strong>Mensalidade ' + esc(b.ref) + '</strong><small>Vencimento ' + fmtDate(b.due) + '</small></div>' + (b.st === 'aberto' ? '<span class="tag amber">Em aberto</span><button class="btn btn-ghost btn-xs" type="button" data-2via>' + ic('download') + ' 2ª via</button>' : '<span class="tag">Pago</span>') + '</li>';
      }).join('') + '</ul></section>';
    }
    var fams = D.load().users.filter(function (u) { return u.role === 'responsavel'; });
    return head('Financeiro', 'Situação das famílias · valores ocultos neste modelo · <span class="tag demo">Dados de exemplo</span>') +
      '<div class="kpis"><div class="kpi">' + ic('check') + '<small>Em dia</small><strong>94%</strong><span>das famílias</span></div><div class="kpi red">' + ic('alert') + '<small>Em aberto</small><strong>7</strong><span>boletos neste mês</span></div><div class="kpi">' + ic('mail') + '<small>Lembretes</small><strong>Automáticos</strong><span>3 dias antes</span></div><div class="kpi">' + ic('card') + '<small>Boletos</small><strong>Pix e boleto</strong><span>integração bancária</span></div></div>' +
      '<section class="panel"><div class="tbl-wrap"><table class="tbl cards-sm"><thead><tr><th>Família</th><th>Situação</th><th>Último pagamento</th></tr></thead><tbody>' + fams.map(function (f, i) {
        return '<tr><td data-l="Família"><div class="u-cell">' + av(f) + '<div><strong>' + esc(f.name) + '</strong><small>' + esc(f.info) + '</small></div></div></td><td data-l="Situação">' + (i % 3 === 2 ? '<span class="tag amber">Em aberto</span>' : '<span class="tag">Em dia</span>') + '</td><td data-l="Último">' + fmtDate(new Date(Date.now() - (i + 2) * 864e5 * 9).toISOString()) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  };
  VIEWS.financeiro.bind = function () { $$('[data-2via]').forEach(function (b) { b.addEventListener('click', function () { toast('Na versão real, o PDF do boleto é gerado pelo banco.'); }); }); };

  // ---------- Usuários: lista
  var filt = { q: '', role: '', st: '' };
  VIEWS.usuarios = function (arg) {
    if (arg) return userForm(arg);
    var db = D.load(), can = lv('usuarios') >= 2, us = db.users;
    var cnt = function (s) { return us.filter(function (u) { return u.status === s; }).length; };
    return head('Usuários', 'Cadastro, edição, senhas, bloqueio e remoção. Seu escopo: <strong>' + esc(D.scope(role(), 'usuarios')) + '</strong>.', can ? '<button class="btn btn-ghost btn-sm" type="button" data-reset-demo>' + ic('refresh') + ' Restaurar exemplo</button><a class="btn btn-primary btn-sm" href="#/usuarios/novo">' + ic('user-plus') + ' Novo usuário</a>' : '') +
      '<div class="kpis"><div class="kpi">' + ic('users') + '<small>Usuários</small><strong>' + us.length + '</strong><span>cadastrados</span></div><div class="kpi">' + ic('check') + '<small>Ativos</small><strong>' + cnt('ativo') + '</strong><span>com acesso</span></div><div class="kpi red">' + ic('lock') + '<small>Bloqueados</small><strong>' + cnt('bloqueado') + '</strong><span>sem acesso</span></div><div class="kpi">' + ic('mail') + '<small>Pendentes</small><strong>' + (cnt('pendente') + cnt('temporaria')) + '</strong><span>convite ou senha temporária</span></div></div>' +
      '<section class="panel"><div class="toolbar"><div class="search"><label class="sr" for="uq">Buscar usuário</label>' + ic('search') + '<input class="input" id="uq" type="search" placeholder="Buscar por nome ou e-mail" value="' + esc(filt.q) + '" data-uq></div>' +
      '<label class="sr" for="ur">Perfil</label><select id="ur" data-ur><option value="">Todos os perfis</option>' + D.ROLE_ORDER.map(function (k) { return '<option value="' + k + '"' + (filt.role === k ? ' selected' : '') + '>' + D.ROLES[k].name + '</option>'; }).join('') + '</select>' +
      '<label class="sr" for="us">Situação</label><select id="us" data-us><option value="">Todas as situações</option>' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (filt.st === k ? ' selected' : '') + '>' + ST[k][0] + '</option>'; }).join('') + '</select></div>' +
      '<div class="tbl-wrap"><table class="tbl cards-sm"><thead><tr><th>Usuário</th><th>Perfil</th><th>Vínculo</th><th>Situação</th><th>Último acesso</th><th><span class="sr">Ações</span></th></tr></thead><tbody data-urows></tbody></table></div><p class="empty" data-uempty hidden>Nenhum usuário encontrado.</p></section>';
  };
  function userRows() {
    var db = D.load(), r = role(), q = filt.q.toLowerCase();
    var list = db.users.filter(function (u) { return (!filt.role || u.role === filt.role) && (!filt.st || u.status === filt.st) && (!q || (u.name + ' ' + u.email).toLowerCase().indexOf(q) > -1); });
    $('[data-urows]').innerHTML = list.map(function (u) {
      var m = D.canManage(r, u.role) && u.id !== me().id, del = lv('usuarios') >= 3 && u.id !== me().id;
      return '<tr><td data-l="Usuário"><div class="u-cell">' + av(u) + '<div><strong>' + esc(u.name) + '</strong><small>' + esc(u.email) + '</small></div></div></td><td data-l="Perfil">' + roleTag(u.role) + '</td><td data-l="Vínculo"><small class="muted">' + esc(u.info) + '</small></td><td data-l="Situação">' + stTag(u.status) + '</td><td data-l="Último acesso"><small>' + rel(u.last) + '</small></td>' +
        '<td><div class="row-actions">' + (m ? '<a class="btn btn-ghost btn-xs" href="#/usuarios/' + u.id + '">' + ic('edit') + ' Editar</a><button class="icon-btn" type="button" data-act="reset" data-id="' + u.id + '" title="Gerar senha temporária" aria-label="Gerar senha temporária para ' + esc(u.name) + '">' + ic('key') + '</button><button class="icon-btn" type="button" data-act="' + (u.status === 'bloqueado' ? 'unblock' : 'block') + '" data-id="' + u.id + '" title="' + (u.status === 'bloqueado' ? 'Desbloquear' : 'Bloquear') + '" aria-label="' + (u.status === 'bloqueado' ? 'Desbloquear ' : 'Bloquear ') + esc(u.name) + '">' + ic(u.status === 'bloqueado' ? 'unlock' : 'lock') + '</button>' + (del ? '<button class="icon-btn" type="button" data-act="remove" data-id="' + u.id + '" title="Remover" aria-label="Remover ' + esc(u.name) + '">' + ic('trash') + '</button>' : '') : '<span class="tag gray" title="Fora do seu escopo">' + ic('lock') + ' Sem permissão</span>') + '</div></td></tr>';
    }).join('');
    $('[data-uempty]').hidden = list.length > 0;
  }
  VIEWS.usuarios.bind = function (arg) {
    if (arg) return bindUserForm(arg);
    userRows();
    $('[data-uq]').addEventListener('input', function (e) { filt.q = e.target.value; userRows(); });
    $('[data-ur]').addEventListener('change', function (e) { filt.role = e.target.value; userRows(); });
    $('[data-us]').addEventListener('change', function (e) { filt.st = e.target.value; userRows(); });
    $('[data-urows]').addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b) userAction(b.dataset.act, b.dataset.id); });
    var rs = $('[data-reset-demo]'); if (rs) rs.addEventListener('click', function () {
      openDialog('<div class="dlg-b"><h2>Restaurar dados de exemplo?</h2><p>Usuários, permissões, comunicados e auditoria voltam ao estado inicial da demonstração.</p></div><div class="dlg-f"><button class="btn btn-ghost btn-sm" value="cancel">Cancelar</button><button class="btn btn-primary btn-sm" value="ok">Restaurar</button></div>', function () { D.reset(); toast('Dados de exemplo restaurados.'); render(); });
    });
  };

  // ---------- ações sensíveis (com confirmação e auditoria)
  function userAction(act, id, after) {
    var u = D.user(id), actor = me().name; if (!u) return;
    if (!D.canManage(role(), u.role)) { toast('Fora do seu escopo de acesso.'); return; }
    var done = after || render;
    if (act === 'reset') {
      openDialog('<div class="dlg-b"><h2>Gerar senha temporária</h2><p>Para <strong>' + esc(u.name) + '</strong>. A senha atual deixa de funcionar e a pessoa precisa criar uma nova no próximo acesso.</p></div><div class="dlg-f"><button class="btn btn-ghost btn-sm" value="cancel">Cancelar</button><button class="btn btn-primary btn-sm" value="ok">' + ic('key') + ' Gerar</button></div>', function () {
        var pw = D.tempPassword(); u.status = 'temporaria'; u.mustChange = true; D.save();
        D.log(actor, 'Senha temporária gerada', u.name, 'Troca obrigatória no próximo acesso');
        setTimeout(function () {
          openDialog('<div class="dlg-b"><h2>Senha temporária</h2><p>Mostrada uma única vez. Entregue à pessoa por um canal seguro. Ela vale por 24 horas.</p><div class="secret"><span>' + esc(pw) + '</span></div><p class="demo-note">' + ic('spark') + ' Exemplo: nenhuma conta real foi alterada.</p></div><div class="dlg-f"><button class="btn btn-primary btn-sm" value="ok">Pronto</button></div>');
          done();
        }, 0);
      });
    } else if (act === 'link') {
      D.log(actor, 'Link de redefinição enviado', u.name, u.email); toast('Link de redefinição enviado para ' + u.email + ' (simulado).'); done();
    } else if (act === 'block') {
      openDialog('<div class="dlg-b"><h2>Bloquear acesso</h2><p><strong>' + esc(u.name) + '</strong> não conseguirá entrar até ser desbloqueado. Sessões abertas são encerradas.</p><div class="field"><label for="b-r">Motivo (fica na auditoria)</label><input id="b-r" name="r" required placeholder="Ex.: pedido da família, desligamento"></div></div><div class="dlg-f"><button class="btn btn-ghost btn-sm" value="cancel">Cancelar</button><button class="btn btn-danger btn-sm" value="ok">' + ic('lock') + ' Bloquear</button></div>', function (f) {
        if (!f.r.value.trim()) { f.r.setAttribute('aria-invalid', 'true'); f.r.focus(); return false; }
        u.status = 'bloqueado'; u.blockReason = f.r.value.trim(); D.save(); D.log(actor, 'Conta bloqueada', u.name, u.blockReason); toast(u.name + ' foi bloqueado.'); done();
      });
    } else if (act === 'unblock') {
      u.status = 'ativo'; u.blockReason = ''; D.save(); D.log(actor, 'Conta desbloqueada', u.name); toast(u.name + ' foi desbloqueado.'); done();
    } else if (act === 'sessions') {
      D.log(actor, 'Sessões encerradas', u.name); toast('Todas as sessões de ' + u.name + ' foram encerradas (simulado).');
    } else if (act === 'remove') {
      if (lv('usuarios') < 3) { toast('Só a direção pode remover usuários.'); return; }
      openDialog('<div class="dlg-b"><h2>Remover usuário</h2><p>Remove o acesso de <strong>' + esc(u.name) + '</strong> de forma definitiva. Na versão real, os dados pessoais são anonimizados conforme a LGPD e o histórico escolar é preservado.</p><div class="field"><label for="rm">Digite <strong>REMOVER</strong> para confirmar</label><input id="rm" name="c" autocomplete="off"></div></div><div class="dlg-f"><button class="btn btn-ghost btn-sm" value="cancel">Cancelar</button><button class="btn btn-danger btn-sm" value="ok">' + ic('trash') + ' Remover</button></div>', function (f) {
        if (f.c.value.trim().toUpperCase() !== 'REMOVER') { f.c.setAttribute('aria-invalid', 'true'); f.c.focus(); return false; }
        var db = D.load(); db.users = db.users.filter(function (x) { return x.id !== u.id; }); D.save(); D.log(actor, 'Usuário removido', u.name, 'Dados anonimizados (LGPD)');
        toast(u.name + ' foi removido.'); location.hash = '#/usuarios';
        if (route().arg === '') render();
      });
    }
  }

  // ---------- Usuários: criar / editar
  function userForm(arg) {
    var isNew = arg === 'novo', u = isNew ? { name: '', email: '', role: 'responsavel', info: '', status: 'pendente', twofa: false } : D.user(arg);
    if (!u) return head('Usuário não encontrado', '') + '<a class="btn btn-ghost btn-sm" href="#/usuarios">Voltar</a>';
    var r = role();
    if (!isNew && (!D.canManage(r, u.role) || u.id === me().id)) return head(u.name, '') + '<div class="panel panel-b"><div class="notice bad">' + ic('lock') + '<span>Este usuário está fora do seu escopo de administração.</span></div></div>';
    if (lv('usuarios') < 2) return denied(D.MODULES[6]);
    var roles = D.ROLE_ORDER.map(function (k) {
      var ok = D.canManage(r, k);
      return '<label class="role-opt"><input type="radio" name="role" value="' + k + '"' + (u.role === k ? ' checked' : '') + (ok ? '' : ' disabled') + '>' + '<span class="av r-' + k + '" aria-hidden="true">' + D.ROLES[k].name[0] + '</span><span><strong>' + D.ROLES[k].name + '</strong><small>' + esc(D.ROLES[k].desc) + (ok ? '' : ' (fora do seu escopo)') + '</small></span></label>';
    }).join('');
    var form = '<form class="panel" data-uform novalidate><div class="panel-h"><h2>' + (isNew ? 'Dados do novo usuário' : 'Dados cadastrais') + '</h2><span class="tag demo">Dados de exemplo</span></div><div class="panel-b form">' +
      '<div class="row2"><div class="field"><label for="f-n">Nome completo</label><input id="f-n" name="n" value="' + esc(u.name) + '" required autocomplete="off"><small class="err" data-err="n"></small></div>' +
      '<div class="field"><label for="f-e">E-mail</label><input id="f-e" name="e" type="email" value="' + esc(u.email) + '" required autocomplete="off"><small class="err" data-err="e"></small></div></div>' +
      '<fieldset class="field fs"><legend>Perfil de acesso</legend><div class="role-pick">' + roles + '</div></fieldset>' +
      '<div class="field"><label for="f-i">Vínculo (turma, filhos ou função)</label><input id="f-i" name="i" value="' + esc(u.info) + '" placeholder="Ex.: 3º ano A · responsável por …"></div>' +
      '<label class="switch"><span><strong>Verificação em duas etapas</strong><br><small class="muted">Obrigatória para a equipe da escola.</small></span><input type="checkbox" name="t"' + (u.twofa ? ' checked' : '') + '></label>' +
      (isNew ? '<label class="switch"><span><strong>Enviar convite de primeiro acesso</strong><br><small class="muted">A pessoa cria a própria senha pelo link (válido por 48 h).</small></span><input type="checkbox" name="inv" checked></label>' : '') +
      '</div><div class="dlg-f"><a class="btn btn-ghost btn-sm" href="#/usuarios">Cancelar</a><button class="btn btn-primary btn-sm" type="submit">' + ic('check') + (isNew ? ' Criar usuário' : ' Salvar alterações') + '</button></div></form>';
    var secPanel = isNew ? '<section class="panel"><div class="panel-h"><h2>Como funciona</h2></div><div class="panel-b"><ul class="checks"><li>' + ic('check') + 'A escola não define nem vê a senha de ninguém.</li><li>' + ic('check') + 'O convite expira em 48 horas.</li><li>' + ic('check') + 'Equipe: 2FA obrigatória no primeiro acesso.</li><li>' + ic('check') + 'Tudo fica registrado na auditoria.</li></ul></div></section>' :
      '<section class="panel"><div class="panel-h"><h2>Senha e segurança</h2>' + stTag(u.status) + '</div><div class="panel-b sec-actions">' +
      '<dl class="kv"><dt>Criado em</dt><dd>' + fmtDate(u.created) + '</dd><dt>Último acesso</dt><dd>' + rel(u.last) + '</dd><dt>2FA</dt><dd>' + (u.twofa ? 'Ativa' : 'Desativada') + '</dd>' + (u.blockReason ? '<dt>Motivo do bloqueio</dt><dd>' + esc(u.blockReason) + '</dd>' : '') + '</dl>' +
      '<div class="sec-act"><span class="t-ic">' + ic('key') + '</span><div><strong>Senha temporária</strong><small>Gera uma senha de uso único; troca obrigatória.</small></div><button class="btn btn-ghost btn-xs" type="button" data-uact="reset">Gerar</button></div>' +
      '<div class="sec-act"><span class="t-ic">' + ic('mail') + '</span><div><strong>Link de redefinição</strong><small>A pessoa cria a nova senha pelo e-mail.</small></div><button class="btn btn-ghost btn-xs" type="button" data-uact="link">Enviar</button></div>' +
      '<div class="sec-act"><span class="t-ic">' + ic('logout') + '</span><div><strong>Encerrar sessões</strong><small>Desconecta todos os aparelhos.</small></div><button class="btn btn-ghost btn-xs" type="button" data-uact="sessions">Encerrar</button></div>' +
      (u.status === 'bloqueado' ? '<div class="sec-act"><span class="t-ic">' + ic('unlock') + '</span><div><strong>Desbloquear acesso</strong><small>Devolve o acesso à conta.</small></div><button class="btn btn-primary btn-xs" type="button" data-uact="unblock">Desbloquear</button></div>' :
        '<div class="sec-act danger"><span class="t-ic red">' + ic('lock') + '</span><div><strong>Bloquear acesso</strong><small>Impede o login até desbloquear.</small></div><button class="btn btn-ghost btn-xs" type="button" data-uact="block">Bloquear</button></div>') +
      (lv('usuarios') >= 3 ? '<div class="sec-act danger"><span class="t-ic red">' + ic('trash') + '</span><div><strong>Remover usuário</strong><small>Definitivo. Só a direção.</small></div><button class="btn btn-danger btn-xs" type="button" data-uact="remove">Remover</button></div>' : '') +
      '</div></section>';
    var title = isNew ? 'Novo usuário' : u.name;
    return '<a class="back" href="#/usuarios">' + ic('arrow') + ' Usuários</a>' + head(title, isNew ? 'Cadastro com convite de primeiro acesso.' : esc(u.email) + ' · ' + esc(D.ROLES[u.role].name)) + '<div class="uform">' + form + secPanel + '</div>';
  }
  function bindUserForm(arg) {
    var f = $('[data-uform]'); if (!f) return;
    var isNew = arg === 'novo';
    $$('[data-uact]').forEach(function (b) { b.addEventListener('click', function () { userAction(b.dataset.uact, arg, function () { render(); }); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = f.n.value.trim(), em = f.e.value.trim().toLowerCase(), rr = (f.querySelector('input[name=role]:checked') || {}).value, bad = false;
      var setErr = function (k, m) { var el = f.querySelector('[data-err=' + k + ']'); el.textContent = m; f[k].setAttribute('aria-invalid', m ? 'true' : 'false'); if (m && !bad) { f[k].focus(); bad = true; } };
      setErr('n', n.split(' ').length < 2 ? 'Informe nome e sobrenome.' : '');
      var dup = D.byEmail(em);
      setErr('e', !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? 'E-mail inválido.' : (dup && dup.id !== arg ? 'Já existe um usuário com este e-mail.' : ''));
      if (bad) return;
      if (!rr || !D.canManage(role(), rr)) { toast('Escolha um perfil dentro do seu escopo.'); return; }
      var staff = D.ROLES[rr].portal === 'equipe', db = D.load();
      if (isNew) {
        var nu = { id: 'u' + Date.now(), name: n, email: em, role: rr, info: f.i.value.trim(), status: f.inv && f.inv.checked ? 'pendente' : 'ativo', twofa: staff || f.t.checked, last: null, created: new Date().toISOString() };
        db.users.push(nu); D.save(); D.log(me().name, 'Usuário criado', n, D.ROLES[rr].name + (nu.status === 'pendente' ? ' · convite enviado' : ''));
        toast('Usuário criado' + (nu.status === 'pendente' ? ' e convite enviado (simulado).' : '.')); location.hash = '#/usuarios/' + nu.id;
      } else {
        var u = D.user(arg), changes = [];
        if (u.role !== rr) changes.push('perfil ' + D.ROLES[u.role].name + ' → ' + D.ROLES[rr].name);
        if (u.email !== em) changes.push('e-mail alterado');
        u.name = n; u.email = em; u.role = rr; u.info = f.i.value.trim(); u.twofa = staff || f.t.checked; D.save();
        D.log(me().name, 'Usuário editado', n, changes.join(', ') || 'dados cadastrais'); toast('Alterações salvas.'); render();
      }
    });
  }

  // ---------- Perfis e permissões (matriz)
  VIEWS.permissoes = function () {
    var db = D.load(), edit = lv('permissoes') >= 3;
    var cards = '<div class="kpis">' + D.ROLE_ORDER.slice(0, 5).map(function (k) {
      var n = D.MODULES.filter(function (m) { return D.level(k, m.id) > 0; }).length;
      return '<div class="kpi"><small>' + (D.ROLES[k].portal === 'equipe' ? 'Equipe' : 'Famílias') + '</small><strong>' + esc(D.ROLES[k].name) + '</strong><span>' + n + ' de ' + D.MODULES.length + ' áreas · ' + db.users.filter(function (u) { return u.role === k; }).length + ' usuários</span></div>';
    }).join('') + '</div>';
    var tbl = '<section class="panel"><div class="panel-h"><h2>Matriz de acesso</h2><div class="legend">' + D.LEVELS.map(function (l, i) { return '<span><span class="lv l' + i + '">' + l + '</span></span>'; }).join('') + '</div></div>' +
      '<div class="tbl-wrap"><table class="tbl matrix"><thead><tr><th>Área</th>' + D.ROLE_ORDER.map(function (k) { return '<th><span class="role-h"><span class="av r-' + k + '" aria-hidden="true">' + D.ROLES[k].name[0] + '</span>' + esc(D.ROLES[k].name) + '<small>' + (D.ROLES[k].portal === 'equipe' ? 'Equipe' : 'Famílias') + '</small></span></th>'; }).join('') + '</tr></thead><tbody>' +
      D.MODULES.map(function (m) {
        return '<tr><td><strong>' + esc(m.name) + '</strong><small>' + esc(m.desc) + '</small></td>' + D.ROLE_ORDER.map(function (k) {
          var key = m.id + '.' + k, locked = D.LOCKED[m.id] || D.LOCKED[key];
          return '<td>' + lvBadge(D.level(k, m.id), D.scope(k, m.id), edit && !locked, key) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></section>';
    var note = '<div class="notice">' + ic('shield') + '<span>' + (edit ? 'Clique em um nível para mudar. O menu lateral de cada perfil muda na hora. Células sem botão são travadas para ninguém perder o acesso à própria conta nem trancar a direção para fora.' : 'Somente a direção altera permissões. Você está vendo em modo consulta.') + ' Nesta demonstração as regras rodam só no navegador; na versão de produção proposta, o servidor aplicaria as mesmas regras em cada requisição.</span></div>';
    return head('Perfis e permissões', 'O que cada perfil vê e pode fazer.', edit ? '<button class="btn btn-ghost btn-sm" type="button" data-perm-reset>' + ic('refresh') + ' Restaurar padrão</button>' : '') + cards + note + tbl;
  };
  VIEWS.permissoes.bind = function () {
    $$('[data-cell]').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.cell.split('.'), db = D.load(), cell = db.perms[p[0]][p[1]];
        cell[0] = (cell[0] + 1) % 4; if (!cell[0]) cell[1] = ''; D.save();
        D.log(me().name, 'Permissão alterada', D.ROLES[p[1]].name, p[0] + ' → ' + D.LEVELS[cell[0]]);
        toast(D.ROLES[p[1]].name + ' · ' + p[0] + ': ' + D.LEVELS[cell[0]]); render();
        var nb = $('[data-cell="' + b.dataset.cell + '"]'); if (nb) nb.focus();
      });
    });
    var r = $('[data-perm-reset]'); if (r) r.addEventListener('click', function () {
      var cur = D.load(), keep = { users: cur.users, comunicados: cur.comunicados, audit: cur.audit };
      D.reset(); var db = D.load(); db.users = keep.users; db.comunicados = keep.comunicados; db.audit = keep.audit; D.save();
      D.log(me().name, 'Permissões restauradas', '', 'Padrão da escola'); toast('Permissões restauradas ao padrão.'); render();
    });
  };

  // ---------- Auditoria
  VIEWS.auditoria = function () {
    var db = D.load();
    return head('Auditoria', 'Cada ação sensível fica registrada: quem fez, o quê, quando. Na versão real, o registro é imutável e fica no servidor.') +
      '<section class="panel"><ul class="list audit">' + db.audit.slice(0, 60).map(auditLi).join('') + '</ul></section>';
  };

  // ---------- Minha conta
  VIEWS.perfil = function () {
    var u = me(), staff = D.ROLES[u.role].portal === 'equipe';
    return head('Minha conta', esc(u.email)) + '<div class="uform">' +
      '<form class="panel" data-pw novalidate><div class="panel-h"><h2>Trocar senha</h2></div><div class="panel-b form">' +
      '<div class="field"><label for="p0">Senha atual</label><input id="p0" name="p0" type="password" autocomplete="current-password"></div>' +
      '<div class="field"><label for="p1">Nova senha</label><input id="p1" name="p1" type="password" autocomplete="new-password" aria-describedby="p1h"><div class="bar"><i data-pw-bar class="w0"></i></div><small class="hint" id="p1h" data-pw-hint>Mínimo de 10 caracteres, com letras e números.</small></div>' +
      '<div class="field"><label for="p2">Confirmar nova senha</label><input id="p2" name="p2" type="password" autocomplete="new-password"><small class="err" data-pw-err></small></div>' +
      '</div><div class="dlg-f"><button class="btn btn-primary btn-sm" type="submit">' + ic('key') + ' Salvar nova senha</button></div></form>' +
      '<section class="panel"><div class="panel-h"><h2>Segurança</h2></div><div class="panel-b sec-actions">' +
      '<dl class="kv"><dt>Perfil</dt><dd>' + esc(D.ROLES[u.role].name) + '</dd><dt>Vínculo</dt><dd>' + esc(u.info) + '</dd><dt>Último acesso</dt><dd>' + rel(u.last) + '</dd></dl>' +
      '<label class="switch sec-act"><span><strong>Verificação em duas etapas</strong><br><small class="muted">' + (staff ? 'Obrigatória para a equipe.' : 'Recomendada.') + '</small></span><input type="checkbox"' + (u.twofa || staff ? ' checked' : '') + (staff ? ' disabled' : '') + ' data-2fa></label>' +
      '<div class="sec-act"><span class="t-ic">' + ic('fingerprint') + '</span><div><strong>Aparelhos conectados</strong><small>Este navegador · agora</small></div><button class="btn btn-ghost btn-xs" type="button" data-out-all>Sair dos outros</button></div>' +
      '</div></section></div>';
  };
  VIEWS.perfil.bind = function () {
    var f = $('[data-pw]'), bar = $('[data-pw-bar]');
    f.p1.addEventListener('input', function () {
      var v = f.p1.value, s = (v.length >= 10) + /[a-z]/.test(v) + /[A-Z]/.test(v) + /\d/.test(v) + /[^\w]/.test(v);
      bar.className = 'w' + s * 20;
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var err = $('[data-pw-err]');
      if (f.p1.value.length < 10 || !/\d/.test(f.p1.value) || !/[a-z]/i.test(f.p1.value)) { err.textContent = 'A nova senha precisa de 10+ caracteres, com letras e números.'; return; }
      if (f.p1.value !== f.p2.value) { err.textContent = 'As senhas não conferem.'; return; }
      err.textContent = ''; f.reset(); bar.className = 'w0'; D.log(me().name, 'Senha alterada', me().name, 'Pelo próprio usuário'); toast('Senha alterada (demonstração: nada foi guardado).');
    });
    var t = $('[data-2fa]'); if (t) t.addEventListener('change', function () { var u = me(); u.twofa = t.checked; D.save(); D.log(u.name, t.checked ? '2FA ativada' : '2FA desativada', u.name); toast(t.checked ? 'Verificação em duas etapas ativada.' : 'Verificação em duas etapas desativada.'); });
    $('[data-out-all]').addEventListener('click', function () { toast('Outros aparelhos desconectados (simulado).'); });
  };

  render();
})();
