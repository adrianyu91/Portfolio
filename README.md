# Adrian Yu: portfolio

My personal site, live at https://adrian-yu.vercel.app.

It is one page: a short description, a pin configuration that filters my projects by technology, a list of projects with a known issue and its fix for each, and a contact form. It has light and dark themes.

## Built with

- Next.js 15.5 (App Router) and React 19
- TypeScript 5
- Tailwind CSS 4, imported only for its CSS reset in `globals.css`
- next-themes for the light and dark themes
- @emailjs/browser for the contact form
- @vercel/analytics for page analytics
- Archivo, loaded with `next/font`

## Run it locally

The app is in `personal-portfolio/`.

```bash
cd personal-portfolio
npm ci
npm run dev
```

Then open http://localhost:3000.

The contact form needs three values in `personal-portfolio/.env.local`. They come from the EmailJS dashboard and are visible in the browser by design, so they are not secrets.

```
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

Without them, sending fails and the form shows my email address instead.

## Checks

```bash
cd personal-portfolio
npm run lint
npx tsc --noEmit
npm run build
node --test src/app/*.test.mjs
```

## Folders

- `personal-portfolio/src/app`: the page, layout, styles and `content.ts`, which holds all the text and project data
- `personal-portfolio/src/app/components`: the page sections, pin configuration and contact form
- `personal-portfolio/public`: the resume PDF, favicons and the link preview image
- `docs/design`: design notes and screenshots of the built page

Releases and how to roll back are in [VERSION.md](VERSION.md). Pushing to `main` deploys the site.
