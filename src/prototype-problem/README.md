# Native problem renderer in the unit content slot (PROTOTYPE)

Throwaway branch `prototype/problem-native-adapter`, branched from `master`
(`a40b7da8`). Not production code, not merged, not pushed.

This is one of two mounts of the same renderer; the other is the existing LMS
unit iframe in `xblocks-core` `prototype/problem-shared-renderer`.

## What it does

`app.tsx` registers **one** widget operation, exactly as the `UnitContentSlot`
README describes:

```
slotId: org.openedx.frontend.slot.learning.unitContent.v1
op: REPLACE, relatedId: 'defaultContent'
```

`NativeProblemContent` gates itself on `optInUnitId`:

- any other unit: renders the default `ContentIFrame` with its props untouched;
- the opted-in unit: renders `NativeProblem`, no unit iframe.

`NativeProblem` is the transport adapter and the only place here that knows a
transport. It reads the first view from the prototype bridge handler
`problem_react_view` on the LMS, submits through the existing
`xmodule_handler/problem_check` route, and renders
`@opencraft/proto-problem-renderer` with view data and callbacks only.

Auth and access are the LMS's own: the site's session cookie (same-site,
cross-origin; the LMS dev settings already allow
`http://apps.local.openedx.io:2000` with credentials) plus the CSRF token the
bridge returns, so the standard Django CSRF check still runs. There is no new
endpoint, no token exchange and no bypass.

## Opted-in keys

| what | key |
| --- | --- |
| course | `course-v1:ParagonProto+RoundTrip+2026_11_24` |
| unit | `block-v1:ParagonProto+RoundTrip+2026_11_24+type@vertical+block@vertical1` |
| problem | `block-v1:ParagonProto+RoundTrip+2026_11_24+type@problem+block@problem1` |

The replaced slot is the **whole unit**, so the opted-in unit must hold only the
opted-in problem. The scratch course today also holds `problem2` (a
`stringresponse`, the legacy fallback) in that unit; before a native run, move
it to a neighbouring unit in Studio. There is no block-level slot and no mixed
unit support, by design.

## Install the shared renderer

```bash
# once, in the xblocks-core prototype worktree
cd ~/work/opencraft/xblocks-core__worktrees/prototype-problem-shared-renderer/prototype/problem-renderer
npm install && npm run pack:local

# here
npm install \
  ~/work/opencraft/xblocks-core__worktrees/prototype-problem-shared-renderer/prototype/problem-renderer/opencraft-proto-problem-renderer-0.1.0.tgz
```

`npm install` adds `"@opencraft/proto-problem-renderer": "file:..."` to
`package.json` and updates `package-lock.json`. That entry is not committed: the
tarball is build output, and a path into another checkout would not reproduce
elsewhere, so imports of the package do not resolve until this step. React 18.3
and Paragon 23.x come from this app (the package declares them as peers), so the
renderer uses the site's Paragon theme with no CSS of its own beyond layout.

## Run

```bash
npm run dev          # PORT=2000 PUBLIC_PATH=/learning, serves site.config.dev.tsx
```

`npm run dev` listens on port 2000. In the local Tutor stack the MFE container
already publishes 2000, so either stop it for the session or point
`baseUrl` in `site.config.dev.tsx` at another port **and** add that origin to
`CORS_ORIGIN_WHITELIST` and `CSRF_TRUSTED_ORIGINS` in
`edx-platform:lms/envs/development.py`. Port 2000 needs neither change.

## Check commands (not run in this branch)

```bash
npx tsc --noEmit
npm run lint
npm test -- src/prototype-problem
npm run build
```

## Browser check

1. Open the opted-in unit in Learning:
   `http://apps.local.openedx.io:2000/learning/course/course-v1:ParagonProto+RoundTrip+2026_11_24/courseware/...`
   — native renderer, no `iframe#unit-iframe`.
2. Pick an answer, submit. Note status, feedback, score and attempts
   (`data-testid="proto-problem-attempts"`).
3. Open and reload the LMS unit document
   `http://local.openedx.io:8000/xblock/block-v1:ParagonProto+RoundTrip+2026_11_24+type@vertical+block@vertical1?view=student_view&preview=0`
   as the same learner: the iframe mount must show the same answer, feedback,
   score and attempts.
4. Theme: the native renderer's Paragon components must follow the site's theme,
   not a default one, while the iframe keeps Paragon's default theme.
5. Every other unit must still show `ContentIFrame`, unchanged.

## Known constraints

- The Learning MFE served by the Tutor container is a prebuilt image, not this
  worktree, so the dev server above (or a rebuilt image) is required to observe
  this adapter.
- The prototype bridge and iframe mount live in the xblocks-core branch; the LMS
  must run that branch with
  `XBLOCKS_CORE_PROBLEM_REACT_RENDERER=1` and
  `XBLOCKS_CORE_PROBLEM_REACT_BLOCK_ID=<the problem key>`.
