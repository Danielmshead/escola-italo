# Escola Ítalo – protótipo de site (demonstração)

Protótipo de demonstração de um site modernizado para a Escola Ítalo (Londrina/PR), feito como proposta de modernização digital.
Não é o site oficial da escola. **A publicação no GitHub Pages está desativada** até a aprovação da proposta.

## Como funciona

Site estático (HTML + CSS + JavaScript próprio, fontes hospedadas no próprio site), sem frameworks e sem servidor.
CSP estrita: nenhum script ou estilo embutido na página; todo JavaScript fica em `assets/js/`.

```
_src/
  build.py            gera as páginas (PT, /en/, /it/):  python3 _src/build.py
  i18n_build.py       traduções PT -> EN/IT usadas pelo build
  i18n/               textos traduzidos ("pt || en || it") e padrões (patterns.json)
  build_stock.py      baixa e otimiza as fotos de banco de imagens (WebP), gera IMAGES.md
  build_brand.py      gera favicon, ícone e imagem de compartilhamento (opcional)
  templates/          modelos Jinja2 das páginas
  data/               conteúdo em JSON (site, atividades, perguntas frequentes, fotos)
  css/  js/           código-fonte do CSS (minificado no build) e do JavaScript
```

Nunca edite os `index.html` gerados à mão: altere os modelos, os JSON ou os textos de `_src/i18n/` e rode `python3 _src/build.py`.

## Páginas

**Site público:** Início · Ensino · Atividades · Matrículas · Dúvidas · Contato (com agendamento de visita), em português, inglês (`/en/`) e italiano (`/it/`).

**Portal (demonstração, dados de exemplo):**
- `entrar/`: duas entradas, **Famílias e alunos** e **Equipe da escola** (professores, secretaria, direção). A equipe passa por verificação em duas etapas. Botões de acesso rápido por perfil; nenhuma senha real.
- `app/`: painel com menu lateral que muda conforme o perfil. Módulos: Início, Comunicados, Agenda, Boletim e diário, Turmas, Financeiro (sem valores), Usuários, Perfis e permissões, Auditoria, Minha conta.
- **Perfis e permissões:** matriz de acesso (Sem acesso · Ver · Editar · Total) com escopo por perfil; a direção edita e o menu de cada perfil muda na hora. Células críticas ficam travadas.
- **Usuários:** criar, editar, gerar senha temporária, enviar link de redefinição, bloquear/desbloquear (com motivo), encerrar sessões e remover (só a direção). Cada ação vai para a auditoria.
- "Ver como" (só direção) para conferir o que cada perfil enxerga.

Tudo roda no navegador: o "banco" é o `localStorage` (`italo-demo-v3`), com usuários fictícios. Qualquer senha e qualquer código de verificação são aceitos na demonstração. Nada é enviado a lugar nenhum.

A arquitetura proposta para a versão de produção está em [docs/ARQUITETURA.md](docs/ARQUITETURA.md) (o código de servidor **não** faz parte deste repositório).

## Idiomas (PT · EN · IT)

- Seletor no cabeçalho, ao lado dos botões de tema e de decorações (no celular, dentro do menu do site público). A escolha fica em `localStorage` (`italo-lang`) e define o `<html lang>`.
- **Site público:** páginas pré-geradas em `/en/` e `/it/` no build, com `hreflang` (melhor para busca e mais leve). Abrir uma página `/en/` ou `/it/` vale como escolha do idioma; a versão em português redireciona quem já escolheu outro idioma.
- **Portal e textos criados por JavaScript** (selo sazonal, curiosidades, mensagens): traduzidos no navegador com `assets/js/i18n-en.js` / `i18n-it.js`, gerados a partir de `_src/i18n/`. O dicionário só é baixado quando o idioma não é português.
- O italiano deve passar por uma revisão rápida de um falante nativo antes de qualquer publicação.

## Temas sazonais e comemorativos

Decorações leves (SVG/CSS, sem imagens) mudam sozinhas pela data: faixa no cabeçalho, selo no logotipo, enfeites discretos no Hero e nas bordas da tela (telas largas), selo com "Você sabia?/Curiosità" e uma nota no menu.
Respeitam `prefers-reduced-motion`, funcionam no claro e no escuro e não mexem no layout.

- Botão liga/desliga ao lado do modo escuro (todos os usuários, público e portal); padrão **ligado**; salvo em `localStorage` (`italo-season`). Não é possível escolher o tema: ele segue a data.
- Dados num único arquivo: `_src/js/season-data.js` (período → tema, com prioridade: data comemorativa > período longo > estação).
- Pré-visualização oculta: `?tema=carnaval` (ou `?tema=off`), e `?data=AAAA-MM-DD` para simular um dia.

| Tema | Data / regra | Fonte |
|---|---|---|
| Verão · Outono · Inverno · Primavera | 21/12 · 20/03 · 21/06 · 23/09 (hemisfério sul; ±1 dia conforme o ano) | Datas astronômicas aproximadas |
| Natal | 01/12 a 26/12 (dia 25 é feriado nacional) | Lei 662/1949; Portaria MGI 11.460/2025 |
| Ano Novo | 31/12 a 02/01 (dia 1º é feriado nacional) | Lei 662/1949 |
| Carnaval | Páscoa −47/−48 dias (exibido de −50 a −46) | Ponto facultativo; Portaria MGI 11.460/2025 (2026: 16 e 17/02) |
| Páscoa | Semana até o Domingo de Páscoa (cálculo gregoriano) | Calendário litúrgico |
| Tiradentes | 21/04 | Lei 662/1949 |
| Dia do Trabalho | 01/05 | Lei 662/1949 |
| Dia das Mães | 2º domingo de maio | Tradição comercial/cívica |
| Corpus Christi | Páscoa +60 dias | Ponto facultativo; Portaria MGI 11.460/2025 (2026: 04/06) |
| Festa Junina | 01/06 a 15/07 | Tradição popular |
| Dia dos Pais | 2º domingo de agosto | Tradição |
| Semana da Pátria / Independência | 01/09 a 07/09 | Lei 662/1949 (7 de setembro) |
| Dia das Crianças · Nossa Senhora Aparecida | 12/10 | Lei 6.802/1980 (feriado de Aparecida) |
| Dia do Professor | 15/10 | Data tradicional |
| Finados | 02/11 (tema sóbrio, sem animação) | Lei 662/1949 |
| Proclamação da República | 15/11 | Lei 662/1949 |
| Dia Nacional de Zumbi e da Consciência Negra | 20/11 | Lei 14.759/2023 |
| Aniversário de Londrina | 10/12 (município instalado em 10/12/1934) | Prefeitura de Londrina, "História da cidade"; feriado municipal |
| Emancipação política do Paraná | 19/12 (posse do 1º presidente da Província, 1853) | Lei estadual 18.384/2014 (data comemorativa, não feriado) |
| Dia de Dom Bosco | 31/01 (exibido de 29 a 31/01) | Festa litúrgica de São João Bosco (Rede Salesiana) |
| Befana / Epifania 🇮🇹 | 05 e 06/01 | Itália: L. 260/1949 e Governo italiano (giorni festivi) |
| Festa della Repubblica 🇮🇹 | 02/06 | Idem |
| Ferragosto 🇮🇹 | 15/08 | Idem |
| San Francesco 🇮🇹 | 04/10 | Itália: festa nacional restabelecida (calendário escolar MIM 2026/27) |

As curiosidades ("Você sabia?/Curiosità") são fatos amplamente difundidos (origem do nome Ferragosto, o presépio de Greccio em 1223, o referendo de 2/6/1946, a Befana, o Cântico das Criaturas, Dom Bosco e o Sistema Preventivo, a origem do nome Londrina, a emancipação do Paraná). Vale uma conferência final antes de publicar.

## Fotos

Só fotos de banco de imagens gratuito (Unsplash, licença Unsplash), usadas como ilustração. Da escola, apenas o logotipo. Lista e links em [IMAGES.md](IMAGES.md).

## De onde vem o conteúdo

- **Da escola (site público https://www.escolaitalo.com.br/):** textos institucionais, etapas, atividades, perguntas frequentes, endereço, telefone, WhatsApp, e-mail, horário e logotipo.
- **Exemplo / pendente:** tudo marcado como <mark>[a confirmar com a escola]</mark> (datas, valores, documentos, prazos).

## Formulários

São apenas demonstração. Há validação no navegador e uma mensagem de sucesso simulada. **Nenhum dado é enviado ou guardado.**

## Segurança

Veja [SECURITY.md](SECURITY.md).

Desenvolvido por Daniel Matias.

## Autoria e licença

© 2026 Daniel Matias da Silva. Todos os direitos reservados. Modelo de demonstração; não é software livre. Ver [LICENSE](LICENSE) e [AUTHORSHIP.md](AUTHORSHIP.md) (manifesto SHA-256 assinado com a chave em `AUTHOR_PUBLIC_KEY.asc`).
