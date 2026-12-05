/*! Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados.
Modelo de demonstração autoral. Reprodução, cópia, modificação ou uso sem autorização escrita proibidos. Ver LICENSE. */
/* Temas sazonais e comemorativos – ÚNICO arquivo de dados.
   Cada regra: período -> id do tema, com prioridade (data específica vence período longo, que vence estação).
   Tipos de período:
     fixed    { from: 'MM-DD', to: 'MM-DD' }  (pode virar o ano, ex.: 12-31 a 01-02)
     easter   { from: n, to: n }               dias relativos ao Domingo de Páscoa (cálculo gregoriano)
     nthSun   { month: M, n: N, before: D }    N-ésimo domingo do mês, começando D dias antes
   Prioridades: 1 = estação, 2 = período longo (Natal, Festa Junina, Semana da Pátria), 3 = data comemorativa.
   Fontes das datas no README do projeto (seção "Temas sazonais"). */
window.ItaloSeasonData = {
  rules: [
    // estações do hemisfério sul (datas aproximadas de solstício/equinócio; variam ±1 dia por ano)
    { id: 'verao',     type: 'fixed', from: '12-21', to: '03-19', prio: 1 },
    { id: 'outono',    type: 'fixed', from: '03-20', to: '06-20', prio: 1 },
    { id: 'inverno',   type: 'fixed', from: '06-21', to: '09-22', prio: 1 },
    { id: 'primavera', type: 'fixed', from: '09-23', to: '12-20', prio: 1 },
    // períodos longos
    { id: 'natal',        type: 'fixed', from: '12-01', to: '12-26', prio: 2 },
    { id: 'junina',       type: 'fixed', from: '06-01', to: '07-15', prio: 2 },
    { id: 'independencia', type: 'fixed', from: '09-01', to: '09-07', prio: 2 },
    // datas comemorativas
    { id: 'anonovo',      type: 'fixed', from: '12-31', to: '01-02', prio: 3 },
    { id: 'befana',       type: 'fixed', from: '01-05', to: '01-06', prio: 3 },
    { id: 'dombosco',     type: 'fixed', from: '01-29', to: '01-31', prio: 3 },
    { id: 'carnaval',     type: 'easter', from: -50, to: -46, prio: 3 },
    { id: 'pascoa',       type: 'easter', from: -7, to: 0, prio: 3 },
    { id: 'tiradentes',   type: 'fixed', from: '04-21', to: '04-21', prio: 3 },
    { id: 'trabalho',     type: 'fixed', from: '05-01', to: '05-01', prio: 3 },
    { id: 'maes',         type: 'nthSun', month: 5, n: 2, before: 2, prio: 3 },
    { id: 'repubblica',   type: 'fixed', from: '06-02', to: '06-02', prio: 3 },
    { id: 'corpus',       type: 'easter', from: 60, to: 60, prio: 3 },
    { id: 'pais',         type: 'nthSun', month: 8, n: 2, before: 2, prio: 3 },
    { id: 'ferragosto',   type: 'fixed', from: '08-15', to: '08-15', prio: 3 },
    { id: 'sanfrancesco', type: 'fixed', from: '10-04', to: '10-04', prio: 3 },
    { id: 'criancas',     type: 'fixed', from: '10-12', to: '10-12', prio: 3 },
    { id: 'professor',    type: 'fixed', from: '10-15', to: '10-15', prio: 3 },
    { id: 'finados',      type: 'fixed', from: '11-02', to: '11-02', prio: 3 },
    { id: 'proclamacao',  type: 'fixed', from: '11-15', to: '11-15', prio: 3 },
    { id: 'consciencia',  type: 'fixed', from: '11-20', to: '11-20', prio: 3 },
    { id: 'londrina',     type: 'fixed', from: '12-10', to: '12-10', prio: 3 },
    { id: 'parana',       type: 'fixed', from: '12-19', to: '12-19', prio: 3 }
  ],
  // c = 3 cores (funcionam no claro e no escuro), m = motivos SVG, chip = texto do selo no Hero,
  // fact = "Você sabia?" (curiosidade verificada), it = data italiana, calm = sem animação (datas sóbrias)
  themes: {
    verao:        { name: 'Verão', chip: 'Bem-vindo, verão', c: ['#f2a93b', '#ef6f4a', '#19b37a'], m: ['sun', 'wave', 'sun'] },
    outono:       { name: 'Outono', chip: 'Outono em Londrina', c: ['#d9822b', '#b5542f', '#c9a227'], m: ['leaf', 'leaf', 'leaf'] },
    inverno:      { name: 'Inverno', chip: 'Inverno: agasalho com nome!', c: ['#5b8def', '#8fb5ff', '#a7c4d9'], m: ['flake', 'flake', 'flake'] },
    primavera:    { name: 'Primavera', chip: 'Chegou a primavera', c: ['#e86aa0', '#f2b84b', '#19b37a'], m: ['flower', 'flower', 'leaf'] },
    natal:        { name: 'Natal', chip: 'Feliz Natal', c: ['#c8283d', '#0c9e5d', '#d8a83a'], m: ['star', 'ornament', 'tree'],
                    fact: 'Na Itália, o presépio é uma tradição forte. Conta-se que o primeiro presépio vivo foi montado por São Francisco de Assis em Greccio, em 1223.', factIt: 'Curiosità' },
    junina:       { name: 'Festa Junina', chip: 'Tempo de festa junina', c: ['#e8a33a', '#d6453d', '#2f7de1'], m: ['flag', 'flag', 'flag'], bunting: true },
    independencia: { name: 'Semana da Pátria', chip: 'Semana da Pátria', c: ['#0c9e5d', '#f2c230', '#2f5fb3'], m: ['star', 'star', 'star'] },
    anonovo:      { name: 'Ano Novo', chip: 'Feliz Ano Novo', c: ['#d8a83a', '#f5e6b8', '#0c9e5d'], m: ['spark', 'star', 'spark'] },
    befana:       { name: 'Epifania · Befana', chip: 'La Befana vien di notte', c: ['#7a4fd6', '#d8a83a', '#0c9e5d'], m: ['star', 'stocking', 'star'], it: true,
                    fact: 'No dia 6 de janeiro (Epifania), as crianças italianas esperam a Befana, uma velhinha que voa numa vassoura e deixa doces nas meias de quem se comportou bem.', factIt: 'Curiosità' },
    dombosco:     { name: 'Dia de Dom Bosco', chip: 'Dia de Dom Bosco · 31 de janeiro', c: ['#2f5fb3', '#d8a83a', '#c8283d'], m: ['star', 'book', 'star'],
                    fact: 'São João Bosco nasceu em 1815 no Piemonte, Itália. Seu Sistema Preventivo se apoia em três pilares: razão, religião e amorevolezza (bondade amorosa).', factIt: 'Você sabia?' },
    carnaval:     { name: 'Carnaval', chip: 'Bom Carnaval!', c: ['#e8467c', '#f2b84b', '#2f9ee1'], m: ['confetti', 'serpentine', 'confetti'] },
    pascoa:       { name: 'Páscoa', chip: 'Feliz Páscoa', c: ['#b48ae0', '#f2c45a', '#19b37a'], m: ['egg', 'flower', 'egg'] },
    tiradentes:   { name: 'Tiradentes', chip: '21 de abril · Tiradentes', c: ['#c8283d', '#e9ecea', '#0c9e5d'], m: ['triangle', 'triangle', 'triangle'], calm: true },
    trabalho:     { name: 'Dia do Trabalho', chip: '1º de maio · Dia do Trabalho', c: ['#d8a83a', '#0c9e5d', '#c8283d'], m: ['gear', 'gear', 'gear'], calm: true },
    maes:         { name: 'Dia das Mães', chip: 'Feliz Dia das Mães', c: ['#e86aa0', '#f4a6c3', '#0c9e5d'], m: ['heart', 'flower', 'heart'] },
    repubblica:   { name: 'Festa della Repubblica', chip: 'Festa della Repubblica · 2 giugno', c: ['#0c9e5d', '#f4f5f0', '#da353b'], m: ['rosette', 'star', 'rosette'], it: true,
                    fact: 'Em 2 de junho de 1946, os italianos votaram num referendo e a Itália se tornou uma república. Desde então, o dia é a festa nacional do país.', factIt: 'Curiosità' },
    corpus:       { name: 'Corpus Christi', chip: 'Corpus Christi', c: ['#d8a83a', '#c8283d', '#0c9e5d'], m: ['flower', 'flower', 'flower'], calm: true },
    pais:         { name: 'Dia dos Pais', chip: 'Feliz Dia dos Pais', c: ['#2f7de1', '#0c9e5d', '#d8a83a'], m: ['star', 'heart', 'star'] },
    ferragosto:   { name: 'Ferragosto', chip: 'Buon Ferragosto · 15 agosto', c: ['#2f9ee1', '#f2a93b', '#da353b'], m: ['sun', 'wave', 'sun'], it: true,
                    fact: 'O nome Ferragosto vem do latim Feriae Augusti, os “descansos de Augusto”, criados pelo imperador romano no ano 18 a.C. Hoje é auge das férias de verão na Itália.', factIt: 'Curiosità' },
    sanfrancesco: { name: 'San Francesco', chip: '4 ottobre · San Francesco', c: ['#8a6a3a', '#19b37a', '#d8a83a'], m: ['leaf', 'tau', 'leaf'], it: true,
                    fact: 'São Francisco de Assis é o padroeiro da Itália. Seu Cântico das Criaturas, escrito em italiano antigo, é um dos primeiros poemas da literatura italiana.', factIt: 'Curiosità' },
    criancas:     { name: 'Dia das Crianças', chip: 'Feliz Dia das Crianças', c: ['#2f9ee1', '#f2b84b', '#e8467c'], m: ['kite', 'balloon', 'kite'] },
    professor:    { name: 'Dia do Professor', chip: 'Obrigado, professores!', c: ['#0c9e5d', '#d8a83a', '#c8283d'], m: ['book', 'star', 'book'] },
    finados:      { name: 'Finados', chip: '2 de novembro · Finados', c: ['#8a9a92', '#b9c4be', '#6f8178'], m: ['candle'], calm: true, quiet: true },
    proclamacao:  { name: 'Proclamação da República', chip: '15 de novembro · Proclamação da República', c: ['#2f5fb3', '#0c9e5d', '#f2c230'], m: ['star', 'star', 'star'], calm: true },
    consciencia:  { name: 'Consciência Negra', chip: '20 de novembro · Dia Nacional de Zumbi e da Consciência Negra', c: ['#d8a83a', '#b5542f', '#2a2a2a'], m: ['star', 'star', 'star'], calm: true },
    londrina:     { name: 'Aniversário de Londrina', chip: 'Parabéns, Londrina! · 10 de dezembro', c: ['#b5542f', '#0c9e5d', '#6b3f2a'], m: ['bean', 'leaf', 'bean'],
                    fact: 'O nome Londrina é uma homenagem a Londres (“pequena Londres”), dada pelos pioneiros da companhia inglesa que colonizou o norte do Paraná. O município foi instalado em 10 de dezembro de 1934.', factIt: 'Você sabia?' },
    parana:       { name: 'Emancipação do Paraná', chip: '19 de dezembro · Emancipação do Paraná', c: ['#0c9e5d', '#2f5fb3', '#e9ecea'], m: ['araucaria', 'star', 'araucaria'],
                    fact: 'Em 19 de dezembro de 1853 tomou posse o primeiro presidente da recém-criada Província do Paraná, separada de São Paulo. A data é comemorada como a emancipação política do estado.', factIt: 'Você sabia?' }
  }
};
