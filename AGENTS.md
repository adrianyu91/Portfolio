# Portfolio

Adrian's personal site. Next.js App Router in `personal-portfolio/`. Vercel project `adrian-yu`; production deploys from `main`.

## Rules
- Never invent facts, numbers, dates or results. Use only what the card, the resume PDF or Adrian provides.
- No emojis in the README or the site. No filler copy or slogans.
- No links to private repos, private dashboards or placeholder URLs.
- Never send a real contact email. Mock `api.emailjs.com` in every test.
- Never put customer names, emails, order numbers or business totals on the site or in screenshots.
- Keep Next.js on a version with no open critical or high advisories.

## Workflow for this repo
- Work on the branch named in the card. Never push to `main`, never force-push, never create tags, no AI co-author trailers. Commit only your own paths.
- Checks: `npm ci`, `npm run lint`, `npx tsc --noEmit`, `npm test`, `npm run build`, then `npm run start` on a spare port and a browser check at 1440x900 and 390x844 in day and night.
- Vercel previews need Adrian's Vercel login. Run the checks above on the branch and treat them as the preview test.
- Stop servers by their own PID or port. Never use `pkill` or `killall`; live bots run on this Mac.
- `main` changes only through a Ship approved by Adrian.
