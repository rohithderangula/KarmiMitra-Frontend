# Karmi Mitra Frontend

Stage 6.2 implements the public Home page. Browse Jobs, Job Details, Login, and Registration have placeholder routes, not working pages or authentication.

## Local development

Use Node.js 22.13 or later in the 22.x line and npm.

```sh
npm ci
# If .env is missing:
cp -n .env.example .env
npm run dev
```

| Variable | Local value | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Base URL for every frontend API call |
| `VITE_DEV_API_TARGET` | `http://127.0.0.1:8000` | Upstream for the Vite development proxy |

Start Django separately using the backend repository's instructions if you want live listings. Vite forwards `/api` requests unchanged to the configured upstream path; the browser calls the frontend origin. A missing or unavailable backend produces a visible error rather than sample jobs. The Home page uses `GET /api/jobs` for the featured and latest listings.

The API base URL can be changed via environment configuration without source changes. Vite embeds it at build time; rebuild after changing it. The dev proxy is not a production proxy. Before connecting separate frontend and backend domains, verify Django session cookies, CSRF bootstrap, rotation and trusted origins, and credentialed CORS. The client already includes credentials and reads the current `csrftoken` cookie for unsafe requests; login and CSRF bootstrap are not implemented in this stage.

## Design source

The untouched Stitch originals are at `/tmp/karmimitra-stitch.cgRik5/stitch_karmi_mitra_ui_ux_platform/`. Home follows `1._home_karmi_mitra/code.html` and its design tokens. Tailwind is compiled locally with PostCSS, including the forms and container-query plugins. The supplied PNG logo is served locally from `public/assets/`. Inter and Material Symbols load from Google Fonts and require external network access.

## Checks

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

The production output is in `dist/`. A static host must serve `index.html` for client-side routes.
