# CardSnap website

Landing page, privacy policy, account deletion and support pages for the CardSnap app (React + Vite).

- `npm install`, then `npm run dev` to work on it.
- `npm run build` writes `dist/`. Upload that folder to any static host. Every page (`/`, `/privacy`, `/delete-account`, `/support`) is pre-filled in its own `index.html`, so it works without JavaScript.
- The policy text is in `src/content.js`. Keep it in step with the privacy screen in the app.
- Change the "Coming soon to Google Play" wording in `src/App.jsx` once the app is live.
