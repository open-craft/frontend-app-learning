# Problem app route (PROTOTYPE)

Throwaway branch `prototype/problem-app-iframe`, based on `master` (`a40b7da8`).
Not production code, not merged, not pushed.

A single chromeless route that a ProblemBlock can embed in its own iframe, so a unit
can keep its other blocks (video, HTML, legacy problems) while one problem renders in
React + Paragon on the site. It replaces nothing: no unit slot operation, no course
chrome, no other route touched.

## What is here

```
app.tsx          App: one route (path `proto/problem`) plus a chromeless role
ProblemApp.tsx   the page: shared renderer + the little iframe transport it needs
constants.ts     app/route/role ids, message types, the `parentOrigin` query name
```

The route is chromeless through `providesChromelessRolesId`, so the embedded page is
just the problem: no site header, footer or course chrome.

## Transport, and why the page holds nothing

The page renders `@opencraft/proto-problem-renderer` from a view the block sends it
over `postMessage`, and asks the block to act:

| From block (parent) | From this page |
| --- | --- |
| `problem-iframe:view` + `view` | `problem-iframe:ready` |
| `problem-iframe:error` + `message` | `problem-iframe:submit` + `answer` |
| | `problem-iframe:reset` |
| | `problem-iframe:resize` + `height` |

Rules kept on purpose:

- the page has no LMS cookie, CSRF token, handler URL or fetch. It cannot submit on
  its own, so a page that frames it gains nothing;
- it accepts messages only from `window.parent` and only from the origin in its
  `parentOrigin` query parameter, and replies only to that origin;
- the view it renders is the server's view, never derived locally; correctness,
  feedback and attempts come from CAPA;
- height is measured with `ResizeObserver` on the page root and reported after each
  render and reflow, so the block can size its iframe.

## Run it

The block points at an absolute URL, so the site must be served on a CORS/CSRF
trusted origin. In this devstack `http://apps.local.openedx.io:1994` is in
`CORS_ORIGIN_WHITELIST` and `CSRF_TRUSTED_ORIGINS`, and the MFE container's 2000 is
left alone:

```bash
# shared renderer tarball from xblocks-core `prototype/problem-nested-iframe`
npm install /path/to/opencraft-proto-problem-renderer-0.1.0.tgz

PORT=1994 PUBLIC_PATH=/ npx openedx dev
# page: http://apps.local.openedx.io:1994/proto/problem?parentOrigin=http%3A%2F%2Flocal.openedx.io%3A8000
```

Opened on its own the page says so (`proto-problem-app-unframed`) instead of
pretending to have data.

The `package.json` / `package-lock.json` tarball entry is **not committed**: the
tarball is build output, so `npm install` writes that entry locally, as on the
previous prototype branches. Everything else on this branch is committed.

## Verified in a browser (2026-12-09, with the xblocks-core branch)

The page rendered the view for a real CAPA single-select problem, submitted Alpha
through the block's same-origin bridge, and showed `Incorrect — Incorrect (0/1 point)`
with attempts 10 → 11; after a reload it showed the same answer, feedback and
attempts. The block resized the iframe from the height this page reported (531px at a
1280px viewport, 608px at 360px). In Learning courseware the nesting is Learning →
unit iframe → this page.

Not proved: other problem types, Save/Show answer/Hints, reset, production hosting or
auth, more than one instance on a page, or non-dev site configuration.
