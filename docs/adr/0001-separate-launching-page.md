# 0001: Keep the launching page separate from the portfolio

- Status: accepted
- Date: 2026-12-28

## Context

The domain needed a page before the portfolio was ready. The portfolio still has placeholder projects and links that should not be public on the domain.

## Decision

Build the launching page as plain HTML in `launching/` with its own deploy config, and publish only that folder. It borrows the base styles and the crowd from the portfolio, so it looks like the same site.

## Consequences

- No unfinished content can reach the domain by accident.
- The page is small and needs no framework.
- Changes to the shared styles or the crowd must be checked on both.
- `launching/` can be deleted once the portfolio is live.
