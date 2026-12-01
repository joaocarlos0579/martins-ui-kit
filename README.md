# Martins UI Kit — Flat 2.0

Site estático. Não há build, backend nem CDN: basta servir a pasta.

## Como hospedar

Copie a pasta `martins-ui-kit/` para qualquer servidor de arquivos estáticos (IIS, nginx, Apache) ou teste localmente:

    python -m http.server 8080
    # abra http://localhost:8080/martins-ui-kit/

Pode ficar na raiz do site ou em um subcaminho; todos os caminhos são relativos.
Se o servidor não conhecer a extensão `.woff2`, associe-a ao tipo `font/woff2`.

## Rotas

A navegação usa hash, como `#/inicio`: `#/cores`, `#/tipografia`, `#/botoes`, `#/telas` e as demais seções do menu lateral.
`mobile.html` traz todas as telas de aplicativo e jogo, com e sem sombra.

## Arquivos

- `index.html` — UI Kit (página inicial)
- `mobile.html` — exemplos mobile
- `kit.css` — tokens de cor, forma e sombra, e componentes (inclui a família gold e a variante de botão amarela)
- `type.css` — tipografia (Space Grotesk e Manrope, pesos 500 e 600)
- `phone.css`, `phones.js`, `kit.js` — telas mobile e ícones
- `fonts/` — fontes locais (woff2 para web; `android/` com ttf para `res/font/`)
- `android/` — `values/colors.xml` (claro), `values-night/colors.xml` (escuro) e `MartinsColors.kt`
