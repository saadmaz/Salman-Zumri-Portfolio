# Deployment

## Launching page

It runs on Cloudflare as static files, in the Worker `salman-zumri`, on `salmanzumri.com` and `www.salmanzumri.com`. You need access to the Cloudflare account that holds the domain.

```bash
npx wrangler login      # once
npm run build:launching
npx wrangler deploy --config launching/wrangler.jsonc
```

A first deploy to a new domain can take a few minutes to reach everyone.

## Portfolio

It is not live yet. Before it replaces the launching page:

- [ ] Replace the placeholder content; see [CONTENT.md](CONTENT.md)
- [ ] Set `site.url` to `https://salmanzumri.com`
- [ ] Set `site.email` and the social links to the real ones
- [ ] Set `site.isPlaceholder` to `false`, so search engines can index the site
- [ ] Add a deploy config for the Next.js build, and record the choice in [adr/](adr/)

If something goes wrong, follow the [rollback runbook](runbooks/rollback.md).
