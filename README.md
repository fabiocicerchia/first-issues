# first-issues

Find a good first issue to work on, across the projects you follow.

A React single-page app served from GitHub Pages, plus a small Express service
that performs the GitHub OAuth token exchange (the client secret cannot live in
the browser, so something server-side has to hold it).

## Running it

```sh
npm install
npm run dev      # the app, on http://localhost:3000
npm run server   # the OAuth token-exchange service, on :5000
```

Both are needed to log in; the app itself reads public issues without one.

| script | what it does |
| --- | --- |
| `npm run dev` | Vite dev server on :3000 (the port the OAuth callback is registered against) |
| `npm run build` | production bundle into `build/` |
| `npm run preview` | serve `build/` locally, as deployed |
| `npm test` | vitest, once |
| `npm run test:watch` | vitest, watching |
| `npm run server` | the Express OAuth service |

## Configuration

The frontend reads these at build time. Vite only exposes variables prefixed
`VITE_` to client code, so put them in `.env` (git-ignored):

| variable | default | |
| --- | --- | --- |
| `VITE_GITHUB_CLIENT_ID` | *empty* | OAuth app client id — public, it appears in the authorize URL |
| `VITE_PROXY_URL` | `http://localhost:5000/authenticate` | where the app posts the OAuth code |
| `VITE_REDIRECT_URI` | `http://localhost:3000/first-issues` | OAuth callback, must match the GitHub app |

The backend reads `secrets.cjs` at the repo root — **not** anything under
`src/`. The client *secret* belongs there and only there: everything in `src/`
is compiled into the browser bundle.

| variable | |
| --- | --- |
| `CORS_ORIGINS` | comma-separated allowlist for `/authenticate` (default: the GitHub Pages host + `http://localhost:3000`) |
| `EXCHANGE_TIMEOUT_MS` | how long to wait on GitHub's token endpoint (default 10000) |
| `SERVER_PORT` | default 5000 |

## Deploying

`npm run build` writes `build/`, with asset paths under `/first-issues/` — the
`base` in `vite.config.mjs`. Publish that directory to the `gh-pages` branch.
