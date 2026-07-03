---
name: Deployment run command must set NODE_ENV=production
description: Diagnostic pattern for a blank/500 production site when the deployment run command bypasses NODE_ENV.
---

Symptom: published site is blank/white, health checks return 500, and deployment logs show
`[vite] Pre-transform error: Failed to load url /src/main.tsx` repeating along with
`command finished with error [node ./dist/index.js]: exit status 1`.

Root cause: Express apps that branch on `app.get("env")` (which mirrors `process.env.NODE_ENV`,
defaulting to `"development"`) to decide between `setupVite` (dev middleware) and `serveStatic`
(serving the built bundle) will run the dev-only Vite middleware in production if NODE_ENV isn't
explicitly set. This happens when `.replit`'s `[deployment] run` calls the built file directly
(e.g. `["node", "./dist/index.js"]`) instead of a script that sets `NODE_ENV=production` first.

**Why:** the dev middleware tries to resolve `/src/main.tsx` against the bundled `dist/` output,
which doesn't have the raw source tree, so it throws and crashes the request loop.

**How to apply:** check `package.json` for a `start` script that prefixes `NODE_ENV=production`
before `node dist/index.js`. If one exists, point the deployment run command at it via
`deployConfig({ run: ["npm", "run", "start"] })` instead of invoking the built file directly.
Never edit `.replit` by hand — always go through `deployConfig`.
