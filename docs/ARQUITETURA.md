<!-- Copyright (c) 2026 Daniel Matias da Silva <head.dev.gg@gmail.com>. Todos os direitos reservados. Ver LICENSE. -->

> **© 2026 Daniel Matias da Silva. Todos os direitos reservados.** Arquitetura autoral de Daniel Matias, reutilizável para qualquer segmento (escolas, clínicas, escritórios, comércio, serviços). Este documento descreve o desenho técnico proposto em ASP.NET Core MVC / C#; o código C# de produção ainda **não** está neste repositório e só será desenvolvido mediante contrato. Reprodução ou uso sem autorização proibidos.

# Arquitetura proposta – versão de produção (Escola Ítalo)

> Documento técnico da versão real. O site publicado hoje é um **protótipo estático de demonstração**: as telas do Portal (Central de Comunicação, Acervo seguro, Modelos da Escola, Painel da equipe) mostram dados de exemplo e não enviam nada.

## 1. Visão geral

```
 Famílias / visitantes ──HTTPS──►  Site público (MVC, páginas em cache)
 Equipe (direção, secretaria, professores) ──HTTPS + login 2FA──►  Portal (Áreas protegidas)
                                     │
                     ┌───────────────┼──────────────────────────┐
                     ▼               ▼                          ▼
              Banco de dados   Armazenamento de arquivos   Fila de tarefas
              (EF Core)        (Acervo seguro + backup)    (Hangfire / BackgroundService)
                                                                │
                                                                ▼
                                                 Meta Graph API (Instagram da escola)
```

Um único sistema, com duas faces: **site público** (rápido, com cache, sem login) e **Portal** (com login individual e permissões por perfil).

## 2. Tecnologia

| Camada | Escolha | Por quê |
|---|---|---|
| Aplicação | **ASP.NET Core MVC em .NET 8 (LTS)**, C# | Suporte de longo prazo, desempenho alto, segurança madura (Identity, anti-forgery, Data Protection). Migração natural para o .NET 10 LTS. |
| Banco de dados | **SQL Server** (Express/Azure SQL) **ou PostgreSQL**, via **Entity Framework Core** com migrações | EF Core permite trocar de banco sem reescrever o sistema. PostgreSQL reduz custo de licença; SQL Server combina com hospedagem Azure. |
| Login e permissões | **ASP.NET Core Identity** com perfis (roles) `Direcao`, `Secretaria`, `Professor`, `Responsavel` e `Aluno`, mais uma matriz de permissões por módulo (Sem acesso · Ver · Editar · Total) com escopo, como na demonstração do portal | Senha forte, bloqueio após tentativas, verificação em duas etapas (2FA por aplicativo autenticador) obrigatória para a equipe. |
| Arquivos | Pasta protegida no servidor **ou** armazenamento de objetos compatível com S3 (ex.: Azure Blob, Backblaze B2), com **backup diário criptografado** em local separado | O original de toda foto/vídeo fica com a escola, mesmo que um post seja apagado do Instagram. |
| Tarefas agendadas | **Hangfire** (painel de tarefas, novas tentativas automáticas) ou `BackgroundService` nativo | Publicação agendada no Instagram, verificação de status, importação do histórico e backups. |
| Front-end | Razor Views + CSS próprio (o mesmo visual do protótipo), JavaScript mínimo, sem CDNs | Leve, acessível e compatível com CSP rígida. |

### Módulos

1. **Site público** – conteúdo editável pelo Painel da equipe (destaque da página inicial, avisos, línguas e atividades, galeria, perguntas frequentes, matrículas). Versões salvas: dá para voltar à anterior.
2. **Central de Comunicação** – criar post a partir de modelo pronto ou de arquivo próprio, legenda, hashtags, agendamento, fluxo de aprovação (professor envia → secretaria/direção aprova) e publicação no Instagram.
3. **Acervo seguro** – todo arquivo enviado é guardado *antes* de ir para o Instagram; registro de turma, data, autor, link do post e status da **autorização de uso de imagem**.
4. **Modelos da Escola** – papel timbrado, apresentações, certificados e diplomas (gerados em lote a partir da turma), bilhetes, textos de WhatsApp, e-mails e stories, sempre com logo, cores e fontes oficiais. Exportação em PDF/PNG.
5. **Área dos pais** – comunicados, agenda e fotos *apenas das turmas dos próprios filhos*.
6. **Auditoria** – quem fez o quê e quando, em todas as áreas.

## 3. Integração com o Instagram (Meta Graph API)

- **Pré-requisitos:** conta do Instagram da escola como **profissional (Empresa ou Criador)**; aplicativo da escola no painel de desenvolvedores da Meta; login pelo fluxo "Instagram Login" (não exige Página do Facebook) ou "Facebook Login" (exige Página vinculada).
- **Acesso:** para administrar **apenas a conta da própria escola**, o nível *Standard Access* é suficiente, sem revisão do aplicativo (App Review). Revisão e verificação da empresa só seriam necessárias para atender contas de terceiros.
- **Publicar:** o sistema cria um *contêiner* de mídia (`POST /<IG_ID>/media`), aguarda o processamento (`status_code`) e publica (`POST /<IG_ID>/media_publish`). Suporta imagem, vídeo, reels, stories e carrossel (até 20 itens).
- **Regras técnicas:** a mídia precisa estar em uma URL pública temporária (o sistema gera um link assinado de curta duração a partir do Acervo); imagens em JPEG (até 8 MB), convertidas automaticamente; limite de publicações por 24 h (100 pela documentação atual; o sistema controla a cota e avisa).
- **Importar o histórico:** `GET /<IG_ID>/media` lista os posts já existentes (até 10 mil), para trazer o passado para o Acervo. Observação: a API não devolve o arquivo de vídeos com música licenciada; nesses casos fica só o link.
- **Tokens:** guardados criptografados (Data Protection / Key Vault), renovados automaticamente antes de expirar, nunca expostos no navegador.
- **Falhas:** se a Meta recusar ou estiver fora do ar, a tarefa tenta de novo (Hangfire) e a equipe é avisada no Painel. O arquivo nunca se perde, porque já está no Acervo.

Referências: <https://developers.facebook.com/docs/instagram-platform/content-publishing/>, <https://developers.facebook.com/docs/instagram-platform/overview>, <https://developers.facebook.com/docs/instagram-platform/app-review>.

## 4. Segurança (OWASP) e LGPD

| Tema | Medida |
|---|---|
| Transporte | HTTPS obrigatório, redirecionamento automático, **HSTS** (`max-age` de 1 ano, `includeSubDomains`). |
| Cabeçalhos | **CSP** rígida (sem scripts inline, sem CDNs), `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. |
| Formulários | **Anti-forgery tokens** em todos os POST, validação no servidor, limite de tamanho e tipo de arquivo (verificação do conteúdo real, não só da extensão). |
| Abuso | **Rate limiting** nativo do ASP.NET Core (login, formulários públicos, uploads); bloqueio de conta após tentativas; proteção anti-spam nos formulários públicos. |
| Acesso | Perfis com o mínimo necessário; 2FA para a equipe; sessão com expiração; cookies `Secure`, `HttpOnly`, `SameSite`. |
| Dados | Consultas parametrizadas via EF Core (sem SQL concatenado), segredos fora do código (variáveis de ambiente / cofre), dependências atualizadas. |
| Auditoria | **Log de auditoria** imutável: login, alterações no site, uploads, aprovações, publicações e downloads. |
| Backup | **Backups criptografados** diários do banco e do Acervo, em local separado, com retenção (ex.: 30 dias) e teste de restauração periódico. |
| LGPD | Base legal e finalidade definidas, termo de **autorização de uso de imagem** por aluno registrado no sistema, acesso dos pais só aos próprios filhos, política de privacidade, canal para pedidos de titulares, retenção e descarte definidos, encarregado (DPO) indicado pela escola. |

## 5. Hospedagem – opções e custos de referência

Valores aproximados por mês, para o porte da escola; **conferir no momento da contratação** (preços em dólar variam com o câmbio).

| Opção | O que inclui | Custo de referência |
|---|---|---|
| **A. VPS Linux** (provedor nacional ou internacional) + PostgreSQL no mesmo servidor + backup em armazenamento de objetos | Mais barato; exige manutenção do servidor (atualizações, monitoramento) | ~R$ 60 a 200/mês + backup ~R$ 10 a 40/mês |
| **B. Azure App Service (Linux, plano básico) + Azure SQL / PostgreSQL gerenciado + Blob Storage** | Banco e atualizações gerenciados, escala fácil, combina com .NET | ~R$ 250 a 600/mês |
| **C. Hospedagem Windows gerenciada (IIS) com SQL Server** | Painel simples, suporte em português | ~R$ 80 a 300/mês |
| Itens comuns | Domínio `.com.br` (registro.br, ~R$ 40/ano), certificado TLS gratuito (Let's Encrypt/gerenciado), CDN/proteção básica gratuita (ex.: Cloudflare Free) | — |

Recomendação inicial: **opção A ou B**, conforme a escola preferir menor custo (A) ou menos manutenção (B). A aplicação é a mesma nas duas.

## 6. Entrega em etapas

1. Site público em MVC + Painel da equipe (edição de conteúdo, versões, auditoria).
2. Acervo seguro + Central de Comunicação com agendamento e publicação no Instagram.
3. Modelos da Escola (geração de PDF/PNG, certificados em lote).
4. Área dos pais.

Cada etapa entra no ar sem interromper a anterior. Itens marcados como **[a confirmar com a escola]** no protótipo dependem de informações oficiais da escola.
