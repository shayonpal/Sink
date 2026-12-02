# Fork notes

This is `shayonpal/Sink`, a fork of [miantiao-me/Sink](https://github.com/miantiao-me/Sink) (AGPL-3.0) that runs the link shortener on `shayon.one`.

Policy: keep the patch minimal and upgrade by merging `upstream/master`. Every change from upstream is listed here.

## Changes from upstream

- `package.json`, `pnpm-lock.yaml`: declare `vue` as a dev dependency. The unit tests import `vue` directly, but upstream never declares it, so pnpm doesn't link it into `node_modules/` and five test files fail to load. The lockfile change is the three-line importer entry only.
- Tracking-parameter cleaning (URL-2). `server/utils/url-clean.ts` adds `cleanTrackingParams()`, which strips `utm_*`, `oly_*`, `fbclid`, `gclid` and other click and mail trackers, plus `si` on YouTube and Spotify and `feature` on YouTube. It filters the raw query segments, so kept parameters stay byte-identical. Called for `link.url` only, in `prepareIncomingLink()` and `replaceLink()` (`server/utils/link-processing.ts`) and in the import prepare step (`server/api/link/import.post.ts`). Tests: `tests/unit/url-clean.spec.ts` and the "tracking-parameter cleaning" block in `tests/api/link.spec.ts`.
- Path-keeping not-found redirect (URL-3). Upstream only reaches `notFoundRedirect` for slug-shaped paths and drops the path. `server/middleware/1.redirect.ts` now sends any non-slug path that isn't a Sink route to `notFoundRedirect` plus the same path and query with a 302, before the slug-format check, and the unknown-slug branch keeps the path too. `server/utils/not-found-redirect.ts` holds the Sink-route list (`/dashboard`, `/api`, `/_docs`, `/_assets`, `/_nuxt`, `/__nuxt`, `/__nuxt_error`, `/__nuxt_island`, `/_i18n`, plus `reserveSlug`, matched as path prefixes) and builds the target by joining strings, so `//evil.com` can't change the host; control characters are percent-encoded. Tests: `tests/unit/not-found-redirect.spec.ts` and `tests/not-found-redirect.spec.ts`, which sets `NUXT_NOT_FOUND_REDIRECT` itself because upstream suites expect a 404 for missing links.
