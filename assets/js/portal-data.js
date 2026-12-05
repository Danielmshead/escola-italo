/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Portal de demonstração – "banco de dados" de exemplo.
   GitHub Pages só hospeda arquivos estáticos, então aqui os dados ficam no localStorage do próprio navegador.
   Todos os nomes, e-mails e registros são FICTÍCIOS. Nenhuma senha real existe: o login de demonstração não confere senha.
   Na versão de produção (docs/ARQUITETURA.md) isto viraria tabelas no SQL Server via ASP.NET Core Identity + EF Core,
   com senhas em hash, bloqueio por tentativas, 2FA e trilha de auditoria no servidor. */
(function (w) {
  'use strict';
  var KEY = 'italo-demo-v3', SKEY = 'italo-session-v3', VERSION = 3;

  var ROLES = {
    responsavel: { name: 'Responsável', portal: 'familias', desc: 'Pai, mãe ou responsável legal. Vê só os próprios filhos.' },
    aluno:       { name: 'Aluno', portal: 'familias', desc: 'Vê a própria agenda, boletim e comunicados da turma.' },
    professor:   { name: 'Professor(a)', portal: 'equipe', desc: 'Turmas em que leciona, diário e comunicados da turma.' },
    secretaria:  { name: 'Secretaria', portal: 'equipe', desc: 'Cadastros de famílias, alunos e professores, senhas e financeiro.' },
    direcao:     { name: 'Direção', portal: 'equipe', desc: 'Acesso total, inclusive perfis, permissões e auditoria.' }
  };
  var ROLE_ORDER = ['responsavel', 'aluno', 'professor', 'secretaria', 'direcao'];
  var LEVELS = ['Sem acesso', 'Ver', 'Editar', 'Total'];

  var MODULES = [
    { id: 'inicio', name: 'Início', icon: 'home', group: 'Geral', desc: 'Painel com resumo do dia' },
    { id: 'comunicados', name: 'Comunicados', icon: 'bell', group: 'Geral', desc: 'Avisos da escola e das turmas' },
    { id: 'agenda', name: 'Agenda', icon: 'cal', group: 'Geral', desc: 'Eventos, provas e reuniões' },
    { id: 'notas', name: 'Boletim e diário', icon: 'book', group: 'Pedagógico', desc: 'Notas, frequência e diário de classe' },
    { id: 'turmas', name: 'Turmas', icon: 'school', group: 'Pedagógico', desc: 'Turmas, professores e alunos' },
    { id: 'financeiro', name: 'Financeiro', icon: 'card', group: 'Secretaria', desc: 'Boletos e situação das mensalidades' },
    { id: 'usuarios', name: 'Usuários', icon: 'users', group: 'Administração', desc: 'Cadastro, edição, senhas, bloqueio e remoção' },
    { id: 'permissoes', name: 'Perfis e permissões', icon: 'matrix', group: 'Administração', desc: 'O que cada perfil vê e pode fazer' },
    { id: 'auditoria', name: 'Auditoria', icon: 'history', group: 'Administração', desc: 'Registro de todas as ações sensíveis' },
    { id: 'perfil', name: 'Minha conta', icon: 'user', group: 'Conta', desc: 'Dados pessoais, senha e verificação em duas etapas' }
  ];

  // nível por módulo e perfil: [nível 0-3, escopo]
  var PERMS = {
    inicio:      { responsavel: [1, ''], aluno: [1, ''], professor: [1, ''], secretaria: [1, ''], direcao: [3, ''] },
    comunicados: { responsavel: [1, 'das turmas dos filhos'], aluno: [1, 'da própria turma'], professor: [2, 'das suas turmas'], secretaria: [2, 'toda a escola'], direcao: [3, 'toda a escola'] },
    agenda:      { responsavel: [1, 'dos filhos'], aluno: [1, 'própria'], professor: [2, 'das suas turmas'], secretaria: [2, 'toda a escola'], direcao: [3, 'toda a escola'] },
    notas:       { responsavel: [1, 'boletim dos filhos'], aluno: [1, 'próprio boletim'], professor: [2, 'diário das suas turmas'], secretaria: [1, 'consulta'], direcao: [3, 'todas as turmas'] },
    turmas:      { responsavel: [0, ''], aluno: [0, ''], professor: [1, 'suas turmas'], secretaria: [2, 'todas'], direcao: [3, 'todas'] },
    financeiro:  { responsavel: [1, 'próprios boletos'], aluno: [0, ''], professor: [0, ''], secretaria: [2, 'todas as famílias'], direcao: [3, 'tudo'] },
    usuarios:    { responsavel: [0, ''], aluno: [0, ''], professor: [0, ''], secretaria: [2, 'famílias, alunos e professores'], direcao: [3, 'todos'] },
    permissoes:  { responsavel: [0, ''], aluno: [0, ''], professor: [0, ''], secretaria: [1, 'consulta'], direcao: [3, 'edita'] },
    auditoria:   { responsavel: [0, ''], aluno: [0, ''], professor: [0, ''], secretaria: [0, ''], direcao: [3, 'tudo'] },
    perfil:      { responsavel: [2, 'própria conta'], aluno: [2, 'própria conta'], professor: [2, 'própria conta'], secretaria: [2, 'própria conta'], direcao: [2, 'própria conta'] }
  };
  // células travadas: evitam que a direção se tranque fora ou que alguém perca a própria conta
  var LOCKED = { 'perfil': 1, 'inicio': 1, 'usuarios.direcao': 1, 'permissoes.direcao': 1, 'auditoria.direcao': 1 };

  function day(n) { var d = new Date(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString(); }

  var USERS = [
    { id: 'u1', name: 'Carla Exemplo', email: 'carla.exemplo@familia.exemplo', role: 'responsavel', status: 'ativo', info: 'Responsável por Pedro Exemplo', kids: ['u3'], twofa: false, last: day(-1), created: day(-210) },
    { id: 'u2', name: 'Rafael Modelo', email: 'rafael.modelo@familia.exemplo', role: 'responsavel', status: 'ativo', info: 'Responsável por Lia Modelo', kids: ['u4'], twofa: true, last: day(-3), created: day(-400) },
    { id: 'u3', name: 'Pedro Exemplo', email: 'pedro.exemplo@aluno.exemplo', role: 'aluno', status: 'ativo', info: '3º ano A', twofa: false, last: day(-2), created: day(-210) },
    { id: 'u4', name: 'Lia Modelo', email: 'lia.modelo@aluno.exemplo', role: 'aluno', status: 'ativo', info: 'Infantil 5', twofa: false, last: day(-6), created: day(-400) },
    { id: 'u5', name: 'Bruno Fictício', email: 'bruno.ficticio@familia.exemplo', role: 'responsavel', status: 'bloqueado', blockReason: 'Cinco tentativas de senha erradas', info: 'Responsável por Sofia Fictícia', kids: ['u6'], twofa: false, last: day(-12), created: day(-90) },
    { id: 'u6', name: 'Sofia Fictícia', email: 'sofia.ficticia@aluno.exemplo', role: 'aluno', status: 'temporaria', info: '1º ano B', twofa: false, last: null, created: day(-90) },
    { id: 'u7', name: 'Júlia Teste', email: 'julia.teste@familia.exemplo', role: 'responsavel', status: 'pendente', info: 'Pré-matrícula 2027 · convite enviado', kids: [], twofa: false, last: null, created: day(-1) },
    { id: 'u8', name: 'Rita Exemplo', email: 'rita.exemplo@italo.exemplo', role: 'professor', status: 'ativo', info: 'Infantil 3 e Infantil 4', twofa: true, last: day(0), created: day(-700) },
    { id: 'u9', name: 'André Modelo', email: 'andre.modelo@italo.exemplo', role: 'professor', status: 'ativo', info: '3º ano A', twofa: true, last: day(-1), created: day(-500) },
    { id: 'u10', name: 'Paula Fictícia', email: 'paula.ficticia@italo.exemplo', role: 'professor', status: 'ativo', info: 'Inglês · todas as turmas', twofa: true, last: day(-4), created: day(-300) },
    { id: 'u11', name: 'Marcos Demo', email: 'marcos.demo@italo.exemplo', role: 'secretaria', status: 'ativo', info: 'Secretaria escolar', twofa: true, last: day(0), created: day(-800) },
    { id: 'u12', name: 'Helena Demo', email: 'helena.demo@italo.exemplo', role: 'direcao', status: 'ativo', info: 'Direção', twofa: true, last: day(0), created: day(-900) },
    { id: 'u13', name: 'Tiago Teste', email: 'tiago.teste@aluno.exemplo', role: 'aluno', status: 'ativo', info: '5º ano', twofa: false, last: day(-5), created: day(-600) },
    { id: 'u14', name: 'Nina Exemplo', email: 'nina.exemplo@italo.exemplo', role: 'professor', status: 'pendente', info: 'Italiano · convite enviado', twofa: false, last: null, created: day(-2) }
  ];
  var DEMO_USER = { responsavel: 'u1', aluno: 'u3', professor: 'u8', secretaria: 'u11', direcao: 'u12' };

  var COMUNICADOS = [
    { id: 'c1', title: 'Festa da Família', text: 'Sábado, das 9h às 12h, com apresentações das turmas e café colaborativo.', to: 'Toda a escola', by: 'Direção', at: day(-1), tag: 'Evento' },
    { id: 'c2', title: 'Reunião de pais do 3º ano A', text: 'Apresentação do projeto do bimestre e conversa individual com a professora.', to: '3º ano A', by: 'André Modelo', at: day(-2), tag: 'Reunião' },
    { id: 'c3', title: 'Lembrete: agasalho identificado', text: 'Com a chegada do frio, pedimos que as peças venham com o nome da criança.', to: 'Educação Infantil', by: 'Secretaria', at: day(-4), tag: 'Aviso' },
    { id: 'c4', title: 'Semana da língua italiana', text: 'Atividades de música, culinária e cultura italiana em todas as turmas.', to: 'Toda a escola', by: 'Coordenação', at: day(-7), tag: 'Pedagógico' }
  ];
  var AGENDA = [
    { d: 1, t: '08:00', title: 'Aula de inglês com música', to: '3º ano A' },
    { d: 2, t: '14:00', title: 'Ensaio de balé', to: 'Infantil 4 e 5' },
    { d: 3, t: '19:00', title: 'Reunião de pais', to: '3º ano A' },
    { d: 5, t: '09:00', title: 'Festa da Família', to: 'Toda a escola' },
    { d: 8, t: '10:00', title: 'Avaliação de matemática', to: '3º ano A' },
    { d: 12, t: '08:30', title: 'Passeio pedagógico', to: '5º ano' }
  ];
  var TURMAS = [
    { id: 't1', name: 'Infantil 3', teacher: 'Rita Exemplo', n: 16, turno: 'Manhã' },
    { id: 't2', name: 'Infantil 4', teacher: 'Rita Exemplo', n: 18, turno: 'Tarde' },
    { id: 't3', name: 'Infantil 5', teacher: 'Nina Exemplo', n: 17, turno: 'Manhã' },
    { id: 't4', name: '1º ano B', teacher: 'Paula Fictícia', n: 20, turno: 'Manhã' },
    { id: 't5', name: '3º ano A', teacher: 'André Modelo', n: 22, turno: 'Manhã' },
    { id: 't6', name: '5º ano', teacher: 'André Modelo', n: 19, turno: 'Tarde' }
  ];
  var BOLETIM = [
    { m: 'Língua Portuguesa', b: [8.5, 9.0, null, null], f: 98 },
    { m: 'Matemática', b: [7.5, 8.0, null, null], f: 97 },
    { m: 'Ciências', b: [9.0, 8.5, null, null], f: 100 },
    { m: 'Inglês', b: [9.5, 9.0, null, null], f: 96 },
    { m: 'Italiano', b: [8.0, 9.0, null, null], f: 96 },
    { m: 'Artes', b: [10, 9.5, null, null], f: 100 }
  ];
  var BOLETOS = [
    { ref: 'Dezembro', due: day(6), st: 'aberto' },
    { ref: 'Novembro', due: day(-24), st: 'pago' },
    { ref: 'Outubro', due: day(-55), st: 'pago' },
    { ref: 'Setembro', due: day(-85), st: 'pago' }
  ];
  var AUDIT = [
    { at: day(-1), actor: 'Marcos Demo', action: 'Usuário criado', target: 'Júlia Teste', detail: 'Convite de primeiro acesso enviado' },
    { at: day(-2), actor: 'Helena Demo', action: 'Usuário criado', target: 'Nina Exemplo', detail: 'Perfil Professor(a)' },
    { at: day(-12), actor: 'Sistema', action: 'Conta bloqueada', target: 'Bruno Fictício', detail: 'Cinco tentativas de senha erradas' },
    { at: day(-20), actor: 'Marcos Demo', action: 'Senha temporária gerada', target: 'Sofia Fictícia', detail: 'Troca obrigatória no próximo acesso' }
  ];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function seed() { return { v: VERSION, users: clone(USERS), perms: clone(PERMS), comunicados: clone(COMUNICADOS), audit: clone(AUDIT) }; }
  var mem = null;
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { mem = null; }
    if (!mem || mem.v !== VERSION) { mem = seed(); save(); }
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} }
  function reset() { mem = seed(); save(); }

  function session() { try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; } }
  function setSession(s) { try { if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY); } catch (e) {} }

  function user(id) { return load().users.filter(function (u) { return u.id === id; })[0] || null; }
  function byEmail(e) { e = (e || '').trim().toLowerCase(); return load().users.filter(function (u) { return u.email === e; })[0] || null; }
  function level(role, mod) { var p = load().perms[mod]; return p && p[role] ? p[role][0] : 0; }
  function scope(role, mod) { var p = load().perms[mod]; return p && p[role] ? p[role][1] : ''; }
  function log(actor, action, target, detail) {
    load().audit.unshift({ at: new Date().toISOString(), actor: actor, action: action, target: target || '', detail: detail || '' });
    save();
  }
  // quem pode administrar quem: direção administra todos; secretaria administra famílias, alunos e professores
  function canManage(actorRole, targetRole) {
    var l = level(actorRole, 'usuarios');
    if (l >= 3) return true;
    if (l >= 2) return ['responsavel', 'aluno', 'professor'].indexOf(targetRole) > -1;
    return false;
  }
  function tempPassword() {
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', out = '', a = new Uint32Array(12);
    (w.crypto || w.msCrypto).getRandomValues(a);
    for (var i = 0; i < 12; i++) { out += abc[a[i] % abc.length]; if (i === 3 || i === 7) out += '-'; }
    return out;
  }

  w.ItaloDemo = {
    ROLES: ROLES, ROLE_ORDER: ROLE_ORDER, LEVELS: LEVELS, MODULES: MODULES, LOCKED: LOCKED, DEMO_USER: DEMO_USER,
    AGENDA: AGENDA, TURMAS: TURMAS, BOLETIM: BOLETIM, BOLETOS: BOLETOS,
    load: load, save: save, reset: reset, session: session, setSession: setSession,
    user: user, byEmail: byEmail, level: level, scope: scope, log: log, canManage: canManage, tempPassword: tempPassword
  };
})(window);
