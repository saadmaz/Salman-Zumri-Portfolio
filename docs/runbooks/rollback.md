# Rollback

Go back to the version that was live before:

```bash
npx wrangler deployments list --name salman-zumri
npx wrangler rollback <version-id> --name salman-zumri
```

Then open [salmanzumri.com](https://salmanzumri.com) to confirm, and revert the change on `main` through a pull request, so that the next deploy does not bring the problem back.
