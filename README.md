# Escola Ítalo – protótipo de site (demonstração)

Protótipo de demonstração de um site modernizado para a Escola Ítalo (Londrina/PR), feito como proposta de modernização digital.
Não é o site oficial da escola. Publicado em: https://danielmshead.github.io/escola-italo/

## Como funciona

Site estático (HTML + CSS + JavaScript próprio, fontes hospedadas no próprio site), servido pelo GitHub Pages, sem frameworks e sem banco de dados.

```
_src/
  build.py            gera as páginas:  python3 _src/build.py
  build_images.py     baixa e otimiza as fotos (WebP):  python3 _src/build_images.py
  build_brand.py      gera favicon, ícone e imagem de compartilhamento (opcional)
  build_print.py      gera os PDFs/PNGs de exemplo dos Modelos (papel timbrado, certificado)
  templates/          modelos Jinja2 das páginas
  data/               conteúdo em JSON (site, atividades, perguntas frequentes, fotos)
  css/  js/           código-fonte do CSS (minificado no build) e do JavaScript
```

Nunca edite os `index.html` gerados à mão: altere os modelos ou os JSON e rode `python3 _src/build.py`.

## Páginas

Início · Ensino · Línguas e atividades · Estrutura e fotos · Matrículas 2027 · Central de dúvidas · Fale conosco (inclui agendamento de visita) · Área dos pais (em breve).

**Portal (demonstração, dados de exemplo):** `portal/` · Central de Comunicação e Acervo seguro (`portal/comunicacao/`) · Modelos da Escola (`portal/modelos/`) · Painel da equipe (`portal/painel/`).

A arquitetura da versão de produção (ASP.NET Core MVC, .NET 8, banco, login por perfis, Instagram, segurança e hospedagem) está em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## De onde vem o conteúdo

- **Da escola (site público https://www.escolaitalo.com.br/):** textos institucionais, missão, visão, valores, etapas, atividades e parceiros, perguntas frequentes, endereço, telefone, WhatsApp, e-mail, horário, logotipo e fotos.
- **Exemplo / pendente:** tudo marcado como <mark>[a confirmar com a escola]</mark> (datas, valores, documentos, prazos, departamentos, política de privacidade).

## Formulários

São apenas demonstração. Há validação no navegador e uma mensagem de sucesso simulada. **Nenhum dado é enviado ou guardado.**
Na versão real, o envio seria ligado a um serviço de formulários ou a um banco de dados da escola (ver `_src/js/app.js`).

## Segurança

Veja [SECURITY.md](SECURITY.md).

Desenvolvido por Daniel Matias.

## Autoria e licença

© 2026 Daniel Matias da Silva. Todos os direitos reservados. Modelo de demonstração; não é software livre. Ver [LICENSE](LICENSE) e [AUTHORSHIP.md](AUTHORSHIP.md) (manifesto SHA-256 assinado com a chave em `AUTHOR_PUBLIC_KEY.asc`).
