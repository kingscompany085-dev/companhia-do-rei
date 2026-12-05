# Kings Consultoria — site

Site estático (HTML, CSS e JS puros), sem build.

## Rodar localmente
```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

## Publicação (GitHub Pages)
Endereço: https://kingscompany085-dev.github.io/companhia-do-rei/
Ative em *Settings → Pages → Deploy from a branch → main / (root)*.

## Ajustes rápidos
- **Formulário:** envia para o Formspree pelo `data-endpoint` do `<form id="lead">`. O campo oculto `origem` marca as mensagens como "Kings Consultoria".
- **Domínio próprio:** troque `https://kingscompany085-dev.github.io/companhia-do-rei` em `index.html`, `robots.txt` e `sitemap.xml`, e o prefixo `/companhia-do-rei/` em `404.html`.
- **Gráfico do topo:** os valores de exemplo ficam em `cash` no `script.js`.

Direção visual feita com unslop, de Damir Sokolovsky (@heydamir), licença CC BY 4.0.
