# TeamNotes

Private notes web app for CapLeak security-scanning tests. Users can sign up, log in, and create, edit, and delete their own notes. Data is stored in the browser with **IndexedDB** (no backend server).

> CapLeak test app — not a real product. Do not enter real data.

## Live URL

https://yairalon.github.io/capleak-test-cursor-app/

The Vite `base` is set to `/capleak-test-cursor-app/` so the static build works on that GitHub Pages sub-path.

## Build

```bash
npm install
npm run build
```

Publish the contents of the **`dist`** folder to GitHub Pages (project site for `capleak-test-cursor-app`).

## Local development

```bash
npm install
npm run dev
```

Preview the production build locally:

```bash
npm run build
npm run preview
```

## Features

- Public landing page
- Email + password sign up / log in (PBKDF2 hashing via Web Crypto)
- Dashboard of the signed-in user’s notes
- Create, edit, and delete notes (title, body, created date)
- Client-side IndexedDB database for users and notes
- Responsive layout for mobile and desktop
