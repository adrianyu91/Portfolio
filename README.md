# Adrian Yu: portfolio

My personal site, live at https://adrian-yu.vercel.app.

The home page is a small pixel town with the Toronto skyline behind it. Each project is a building. The About Me building holds my background, resume and contact links. Under the town is a text version of the same content for visitors without JavaScript.

## How the town works

- Walk with the arrow keys, or tap a spot on a touch screen. Click or tap a building to walk to it.
- Walking up into a building's doorway opens its screen: the project name, a short description, the technologies it uses, and its public links. Buildings marked BETA, PRIVATE or SOON show a note instead of links.
- Walking into the About Me building takes you inside. Walk up to a case on the wall to open it: About, Resume, GitHub, LinkedIn or Email.
- The Projects button opens the text version of the project list. The Contact button opens the contact form.
- Settings sets the time of day (or follows Toronto time), the season, the lamp posts, the falling snow, petals or leaves, and the colours of the character. Settings are saved in the visitor's own browser.

The sky, sun and lamps follow the time in Settings. The sun's position is calculated for Toronto.

## Built with

- Next.js 15.5 (App Router) and React 19
- TypeScript 5
- Canvas 2D for the town, drawn in code with no image assets
- Jersey 10 and Silkscreen, loaded with `next/font`
- @emailjs/browser for the contact form
- @vercel/analytics for page analytics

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

Without them, sending fails and the form shows an error with my email address.

## Checks

```bash
cd personal-portfolio
npm run lint
npx tsc --noEmit
npm run build
npm test
```

`npm test` runs the unit tests in `src/app/`, including the town's tests in `src/app/town/`.

## Folders

- `personal-portfolio/src/app`: the page, layout, styles, `content.ts` (all the text and project data) and the page-level tests
- `personal-portfolio/src/app/town`: the town: the canvas engine, buildings, sky and sun, screens and settings
- `personal-portfolio/public`: the resume PDF, favicons and the link preview image
- `docs/design/built`: screenshots of the built town

Releases and how to roll back are in [VERSION.md](VERSION.md). Pushing to `main` deploys the site.
