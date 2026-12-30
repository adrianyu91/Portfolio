# Adrian Yu: portfolio

My personal site, live at https://adrian-yu.vercel.app.

It's a single page with my projects, skills, resume and a contact form, in light and dark themes.

## Built with

- Next.js 15 and React 19
- TypeScript
- Tailwind CSS
- EmailJS for the contact form
- Vercel for hosting and analytics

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

## Folders

- `personal-portfolio/src/app`: the page, layout and styles
- `personal-portfolio/src/app/components`: page sections
- `personal-portfolio/public`: images, icons and the resume
- `docs/design`: design mockups

Releases and how to roll back are in [VERSION.md](VERSION.md). Pushing to `main` deploys the site.
