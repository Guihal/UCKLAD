# Vite + EJS + TypeScript + SCSS — setup notes

This project uses Vite with EJS templates in `src/html/pages`. The Vite root is set to `src/html/pages` to allow building multiple page HTML files into `app/` folder.

Key points and commands:

-   Start dev-server (with open):

```bash
npm run dev
```

-   Build for production (output to `app/`):

```bash
npm run build
```

-   Preview built site:

```bash
npm run preview
```

Changes made:

1. `package.json`:

    - Replaced `webpack build` with `vite build` and added `dev` and `preview` scripts.

2. `vite.config.ts`:

    - Added `server.fs.allow` pointing to `src` so Vite can import files outside `root` (needed when `root` is a subfolder and you import `../js` & `../scss`).
    - Fixed EJS includes: pass `filename` to `ejs.render` and set `views` to `src/html` so `include('../templates/head.html')` resolves correctly.

3. `src/html/templates/head.html`:

    - Changed the script tag to `<script type="module">` — Vite processes TypeScript imports in modules.
    - Removed direct `<link href="../../scss/main.scss" rel="stylesheet"/>` — browsers can't load SCSS directly.

4. `src/js/main.ts`:
    - Imported `../scss/main.scss` so Vite will compile SCSS and inject CSS automatically.

Why these changes?

-   Vite serves files from a single `root` directory; importing code or styles from outside that folder requires `server.fs.allow` to be set. That was likely blocking imports and producing errors.
-   The browser cannot load `.scss` files directly. With Vite you should either import SCSS from your JS entry and let Vite handle bundling, or pre-build `.css` and link it.
-   `package.json` used `webpack` previously — replace it with Vite commands for correct operation.

Optional recommendations and troubleshooting:

-   If you still need multiple HTML entry points, the current `vite.config.ts` has a plugin that uses `glob` to set multiple `rollupOptions.input` entries; keep that.
-   If `ejs` templates aren't being rendered, check the plugin that calls `ejs.render(html, data, ...` in `vite.config.ts`.
-   If you use external assets from root paths, add them to `public/` or adjust `server.fs.allow` accordingly.

If you want, I can also update `src/html/templates/head.html` to keep per-page CSS imports using green-field approach (e.g., import scss in each page-specific `main.ts`) so you can have different styles per page.
