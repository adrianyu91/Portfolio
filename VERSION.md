# Versions

## How to downgrade

- Vercel: open the project, Deployments, pick the older production deployment, Instant Rollback.
- Git: `git revert <commit>` on a branch, then merge it to `main`.
- Do not go back to v0.1.0. It runs Next.js 15.3.4, which has critical remote code execution holes.

| Tag | Date | What |
| --- | --- | --- |
| v0.1.1 | 2026-12-30 | Next.js security update |
| v0.1.0 | 2025-09-25 | Site before the security update (vulnerable) |

## v0.1.1 - 2026-12-30 - feat/security-next-15.5.31

- What changed: Next.js 15.3.4 to 15.5.31, which fixes CVE-2025-55182 (GHSA-9qr9-h5gf-34mp) and the later Next.js and React Server Components advisories. No design or content changes.
- Files: `personal-portfolio/package.json`, `personal-portfolio/package-lock.json`, `VERSION.md`
- Ops: none.
