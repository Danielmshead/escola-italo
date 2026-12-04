# Segurança deste protótipo

O site é 100% estático: não há servidor próprio, banco de dados, login, cookies nem contas. Isso elimina quase toda a superfície de ataque. Medidas adotadas:

## No navegador

- **Content-Security-Policy** (tag `<meta>` em todas as páginas): `default-src 'none'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`, `connect-src 'none'`, `form-action 'none'`, `base-uri 'none'`, `object-src 'none'` e `frame-src` apenas para o OpenStreetMap.
- **Sem JavaScript nem CSS embutidos (inline):** todo código é de arquivos do próprio site (`assets/js/*.js`, `assets/css/style.css`). O único bloco embutido é o JSON-LD de SEO, que não é executado.
- **Sem terceiros:** nenhuma CDN, fonte externa, analytics, rastreador, pixel ou cookie. Por isso não há SRI a configurar; se um recurso externo for adicionado no futuro, ele deve usar SRI.
- **Mapa com consentimento:** o mapa do OpenStreetMap só é carregado quando a pessoa clica em "Carregar mapa interativo", dentro de um `iframe` com `sandbox` e `referrerpolicy="no-referrer"`. Sem clicar, nenhuma requisição a terceiros é feita.
- **Política de referenciador:** `<meta name="referrer" content="no-referrer">`.
- **Links externos:** todos com `rel="noopener noreferrer"`.
- **Formulários só de demonstração:** `form-action 'none'` na CSP e `connect-src 'none'` impedem envio. A validação roda só no navegador, nada é enviado nem armazenado. A versão real precisaria de serviço/banco, proteção contra spam, HTTPS e política de privacidade (LGPD).
- **Sem indexação:** `<meta name="robots" content="noindex">` em todas as páginas.

## No repositório

- Sem segredos, chaves ou dados pessoais. Apenas conteúdo público da escola e código.
- Fotos: vêm da galeria pública da escola, escolhidas para evitar rostos de crianças em close; são usadas apenas para demonstração e baixadas por `build_images.py` (os originais não ficam no repositório).
- Material de negociação (proposta em PDF) não faz parte deste repositório.

## Limites conhecidos (GitHub Pages)

O GitHub Pages não permite definir cabeçalhos HTTP próprios. Por isso `frame-ancestors`, `X-Content-Type-Options`, `Permissions-Policy` e HSTS (este último o GitHub já aplica em HTTPS) não podem ser configurados aqui. Em hospedagem própria, a recomendação é repetir a CSP como cabeçalho e acrescentar:

```
Content-Security-Policy: (mesma política da tag meta) + frame-ancestors 'none'
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=()
Strict-Transport-Security: max-age=31536000; includeSubDomains
```

## Como reportar

Encontrou algo? Fale com Daniel Matias.
