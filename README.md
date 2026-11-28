# Diário da Moto

Controle de manutenções, peças, trocas de óleo e abastecimentos da sua moto.
Feito em React + TypeScript + Vite. Funciona no celular e pode ser instalado na tela inicial (PWA).

## Rodar no computador

```bash
npm install
npm run dev
```

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie estes arquivos (`git push` na branch `main`).
2. No repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. O workflow `.github/workflows/deploy.yml` publica sozinho a cada push.
4. O endereço fica `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

Também funciona em Netlify, Vercel ou Cloudflare Pages: comando de build `npm run build`, pasta `dist`.

## Onde ficam os dados

Nesta versão os registros ficam salvos **no navegador do aparelho** (localStorage).
Use **Exportar CSV** no Histórico para fazer backup.
Para sincronizar entre aparelhos, implemente `pullCloud` e `pushCloud` em `src/sync.ts` com um backend (ex.: Supabase ou Firebase).
