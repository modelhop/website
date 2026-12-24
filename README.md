# ModelHop Website

Documentation website for [ModelHop](https://github.com/modelhop/modelhop), hosted on Vercel.

## How it works

At build time, `scripts/fetch-docs.js` downloads the latest docs from [modelhop/docs](https://github.com/modelhop/docs) and renders them as static pages with Next.js.

## Development

```bash
npm install
npm run dev
```

Run the tests with `npm test`.

## Deployment

Push to `main` — Vercel builds automatically.

The build script (`npm run build`) fetches docs fresh from GitHub on every deploy.
