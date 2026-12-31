# Versions

## How to downgrade

- Vercel: open the project, Deployments, pick the older production deployment, Instant Rollback.
- Git: `git revert <commit>` on a branch, then merge it to `main`.
- Do not go back to v0.1.0. It runs Next.js 15.3.4, which has critical remote code execution holes.

| Tag | Date | What |
| --- | --- | --- |
| v0.2.0 | 2026-12-31 | Pixel town home page, new README and link preview |
| v0.1.1 | 2026-12-30 | Next.js security update |
| v0.1.0 | 2025-09-25 | Site before the security update (vulnerable) |

## v0.2.0 - 2026-12-31 - feat/town

- What changed: the home page is a pixel town of Toronto. Each project is a building that opens its own screen, the About Me building holds the background and contact cases, and a Settings panel sets the time of day, season, lamps, weather and character colours (saved in the browser). A text version of the project list is available from the menu, and visitors without JavaScript get it on the page. The contact form opens from the town. The README describes the town, and the link preview image shows the town at dusk.
- The town is drawn smaller under a taller skyline, so wide windows show more town and the sky and CN Tower stay on screen. The name panel and menu buttons are smaller on desktop.
- Files: `personal-portfolio/src/app/` (page, layout, town, content, styles), `personal-portfolio/public/portfolio.png`, `AGENTS.md`, `README.md`, `VERSION.md`, `docs/design/` (old design explorations removed)
- Ops: none.

## v0.1.1 - 2026-12-30 - feat/security-next-15.5.31

- What changed: Next.js 15.3.4 to 15.5.31, which fixes CVE-2025-55182 (GHSA-9qr9-h5gf-34mp) and the later Next.js and React Server Components advisories. No design or content changes.
- Files: `personal-portfolio/package.json`, `personal-portfolio/package-lock.json`, `VERSION.md`
- Ops: none.
