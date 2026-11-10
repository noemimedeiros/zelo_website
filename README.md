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
- `src/app/shared`: logo, ícones, celular com as telas do app e as ilustrações da introdução.
- `src/app/privacy/terms.data.ts`: gerado, não editar à mão.
- `src/app/core/site.config.ts`: chave do formulário (Web3Forms) e link da Play Store.
- `public/_redirects`: faz `/privacidade` abrir direto no Cloudflare Pages e no Netlify.
