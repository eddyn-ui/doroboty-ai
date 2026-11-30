# PostHog product analytics (Event Scout)

## Intent and acceptance

See a pageview and a click from the production URL (https://doroboty-ai-j9xv.netlify.app) in PostHog project "DoRoboty.ai" (Cloud EU), Activity → Live.

- posthog-js initialised only when `VITE_POSTHOG_KEY` is present at build time (Netlify environment variable); local dev and Playwright runs send nothing.
- Cookieless/anonymous: memory persistence, `person_profiles: identified_only`.
- Autocapture on (clicks, no input values); pageviews on hash route changes.
- Private areas excluded: every view behind `RequireRole` (profiles, CVs, applications, candidates, screening review) is wrapped in `ph-no-capture` (`display: contents`), which excludes autocapture and blocks the area in session recordings. Recordings mask all inputs.
- Privacy page and FEATURES.md (SYS-03, PUB-09) describe the behaviour.
- Suggested test button: "Przeglądaj oferty" / any public link on the homepage or listing.

## Hosting

Netlify needs `VITE_POSTHOG_KEY` (project token `phc_…`, public by design) in the production context. `VITE_POSTHOG_HOST` optional, defaults to `https://eu.i.posthog.com`. Vite inlines the value at build time, so a new deploy is required after setting it.

## Validation

`./scripts/verify` (2026-11-30): first run failed only because Playwright Chromium was missing. After the user approved `npx playwright install chromium`, the full gate passed (exit 0): formatting, design-system kit, lint, types, 36 unit tests, packet, build and 34 Chromium journeys (including the "no external requests" checks, confirming no analytics without the key).

Manual check in the local dev server: `/#/app/profil` renders unchanged, the workspace is wrapped in a `display: contents` `ph-no-capture` element, and no external requests are made without the key.

Netlify: `VITE_POSTHOG_KEY` set for all deploy contexts (a production-only value was refused with HTTP 403 by the API), so deploy previews also report to the same project.

Production (c27fb26): PostHog Events showed `$pageview` and `clicked link with text "Zobacz oferty"` from https://doroboty-ai-j9xv.netlify.app/. No second pageview for `/#/oferty`: `capture_pageview: "history_change"` compares only pathname. Fixed with `{ path: true, hash: true }`; local debug run logged a `$pageview` per hash navigation. Local autocapture could not be observed because remote config cannot load against the dummy host. `./scripts/verify` passed again (36 unit, 34 e2e).

Follow-up (2026-11-30): every event had $pathname "/" because routes live in the hash, so web analytics merged all pages; a Netlify preview visit also stored its _nf_embed token in $current_url. before_send now rewrites $pathname from the hash route and strips _nf_embed from $current_url/$referrer/$initial_current_url (unit tests in src/lib/analytics.test.ts). Project settings changed via PostHog MCP: dead-click capture on; test-account filters also exclude $browser "Claude" (agent browser) and URLs containing _nf_embed, applied by default to new insights.
