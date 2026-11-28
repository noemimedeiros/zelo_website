# Zelo: site de divulgação

Landing page do Zelo em Angular + GSAP (ScrollTrigger).

```bash
npm install
npm start            # http://localhost:4200
npm run build        # gera dist/zelo-site/browser, pronto para hospedagem estática
npm run sync:termos  # copia os termos do app (../zelo_app) para a página /privacidade
```

- `src/app/home`: página inicial. As animações ficam em `home.motion.ts`; quem pede menos
  movimento no sistema vê a página parada.
- `src/app/shared`: logo, ícones (HugeIcons), celular com capturas reais do app, ilustrações em vidro e navegação (trilho de seções, trilha, sanfonas).
- `public/telas`: capturas do app em WebP. Para trocar: tire as capturas no celular e salve em Imagens\Zelo\celular (`<tela>_claro.png` e `<tela>_noturno.png`), ajuste a lista em `tools/telas.mjs` e rode `node tools/telas.mjs`. Ele também gera `src/app/shared/telas.ts`, com os endereços versionados pelo conteúdo: o navegador guarda as capturas por um ano (`public/_headers`), e a versão no endereço faz uma captura nova chegar a quem já visitou o site.
- `src/app/privacy/terms.data.ts`: gerado, não editar à mão.
- `src/app/core/site.config.ts`: chave do formulário (Web3Forms) e link da Play Store.
- `public/_redirects`: faz `/privacidade` abrir direto no Cloudflare Pages e no Netlify.
