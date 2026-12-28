# Contributing

1. Create a branch from `main`: `feat/...`, `fix/...`, `docs/...` or `chore/...`.
2. Make small commits with [conventional messages](https://www.conventionalcommits.org), such as `fix: keep the headline clear of the header`.
3. Run the checks:

   ```bash
   npm run lint && npm run format:check && npm run typecheck && npm test && npm run build
   ```

4. Open a pull request into `main`. CI has to pass. Pull requests are merged with a merge commit.

## House rules

- Copy, links and projects go in `src/data/site.ts`, never in a component.
- Colours come from the variables at the top of `src/styles/base.css`.
- Every animation needs a still version for people who prefer reduced motion.
- Canvases must stop drawing when they are off screen; `useStage` and `mountCrowd` already do this.
- Check both themes and a phone width before asking for a review.
- Do not commit unedited photos. Only the processed `.webp` files belong in `public/me/`.
