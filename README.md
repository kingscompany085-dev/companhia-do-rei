# KING'S Company — Site institucional

Site estático (HTML, CSS e JS puros), pronto para GitHub + Netlify.

## Rodar localmente
```bash
python3 -m http.server 8080
# abra http://localhost:8080
```
O envio do formulário só funciona publicado no Netlify (ou com `data-endpoint` preenchido).

## Publicação atual: GitHub Pages
Endereço: https://kingscompany085-dev.github.io/companhia-do-rei/
Ative em *Settings → Pages → Deploy from a branch → main / (root)*. O GitHub Pages em repositório privado exige plano pago; no plano gratuito o repositório precisa ser público.

O formulário envia para o Formspree (`data-endpoint` e `action` no `<form id="lead-form">`). As solicitações chegam no painel e no e-mail da conta Formspree. Os arquivos `netlify.toml`, `_headers` e `_redirects` são ignorados lá e passam a valer se o site for para o Netlify.

## Deploy no Netlify (alternativa)
1. Suba esta pasta para um repositório no GitHub.
2. No Netlify: *Add new site → Import from Git*, escolha o repositório. Não há comando de build; a pasta publicada é a raiz.
3. Em *Forms*, ative a detecção de formulários. As solicitações chegam no formulário `diagnostico`.

## Ajustes rápidos
- **Domínio próprio:** troque `https://kingscompany085-dev.github.io/companhia-do-rei` em `index.html`, `robots.txt` e `sitemap.xml`, e o prefixo `/companhia-do-rei/` em `404.html`.
- **Endpoint externo (JSON):** preencha `data-endpoint="https://..."` no `<form id="lead-form">` e adicione o domínio em `connect-src` no `_headers`.
- **Vídeo na intro:** coloque o arquivo em `assets/` e preencha `data-video="assets/intro.mp4"` na `<div id="intro">`.
- **Múltiplo de valuation da calculadora:** `VALUATION_MULTIPLE` em `script.js` (padrão 4×).
