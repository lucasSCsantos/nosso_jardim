# Repository Guidelines

## Project Structure

Nosso Jardim is a Vite PWA with JavaScript modules at the repository root.

- `index.html` and `style.css` define the responsive interface. `main.js` handles navigation, dates, audio, and IndexedDB memories.
- `garden.js` renders the Three.js scene and positions photo markers. `sky.js` paints the canvas backdrop.
- `picker.html`, `picker.css`, and `picker.js` control the prototype comparison at `/?v=1`. Press 1–3 to switch views.
- `public/` contains sample artwork and app icons. `vite.config.js` defines the PWA manifest and offline cache.

## Build and Development

Use Node.js 22.23 or a compatible release. Run commands from the repository root.

- `npm ci` installs dependencies from `package-lock.json`.
- `npm run dev` starts Vite for interactive development.
- `npm run build` generates the production site and service worker in `dist/`.
- `npm run preview` serves the latest build. Rebuild after edits before checking offline behavior.

## Coding Style

Use ES modules, single-quoted strings, and camelCase names such as `openDay`. Match the surrounding indentation, typically one space per nested block. Keep browser modules in `.js` and standalone Node scripts in `.mjs`. No formatter or linter is configured.

Keep interface copy in Brazilian Portuguese. Use `America/Sao_Paulo` for day boundaries and count the starting date as day one.

## Testing

Install Google Chrome. Build the app, leave preview running at `http://localhost:4173/`, then run `node check.mjs` in another terminal.

Extend `check.mjs` with Playwright interactions and Node assertions for changed behavior. The script checks offline photo persistence and the first anniversary count of 366 flowers. Review console errors and inspect desktop and mobile screenshots in `qa/` manually. No coverage threshold is configured.

Use synthetic photos and messages in tests. Never commit personal memories, generated screenshots, or build output.

## Commits and Pull Requests

Follow the initial commit’s Portuguese imperative style with a conventional prefix, for example `feat: adicionar seletor de jardins`.

Describe the user-visible change, link related issues when available, and report build and test results. Include desktop and mobile screenshots for visual changes.
