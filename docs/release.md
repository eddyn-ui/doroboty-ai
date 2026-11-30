# Release runbook (Netlify)

Owner: the project owner (repository eddyn-ui/doroboty-ai). She publishes, watches the first sessions and responds to problems. Contact for users: the person who shared the link.

Production URL: https://doroboty-ai-j9xv.netlify.app (Netlify project `doroboty-ai-j9xv`, team "Eddyn's team").

The app is a static site. No server, database, environment variables or secrets. Data (including E2 attempts) lives only in each visitor's browser (localStorage).

## 1. Before a release

1. Work on `main`. Note the commit you release (`git log -1 --oneline`).
2. Run locally: `npm ci`, `npm run build`, `npm test`, `npm run lint`. All must pass. The Vite chunk-size warning is known and not a blocker.
3. Optional but recommended: `npm run preview` and walk the smoke test below on http://127.0.0.1:3001.

## 2. How publishing works

The Netlify project is linked to `eddyn-ui/doroboty-ai`. Every push to `main` builds and publishes a new production deploy, usually in under a minute. The deploy list shows the commit each deploy was built from.

Build settings live in `netlify.toml` and win over the Netlify UI: build command `npm run build`, publish directory `dist`, Node.js 24. No environment variables are needed. Do not add any.

Visitor access: production is public; Deploy Previews and branch deploys require a Netlify team login (Manage → Who can see it → Private, applies to Previews only).

Hash routing (`/#/...`) and `base: "./"` mean no redirects or rewrites are required.

If the link to the repository is ever lost: Manage → Build and deploy → Repository → Connect an existing repository → GitHub → `eddyn-ui/doroboty-ai`, branch `main`. Leave the build fields as `netlify.toml` fills them.

## 3. Smoke test right after publishing (about 5 minutes)

On the production URL, in a private window:

1. The address starts with `https://` and the home page shows the DoRoboty.ai illustration.
2. "Dla firm" → "Wejdź jako Karolina Wiśniewska" → Kandydaci → "Od kogo zacząć? (test)".
3. Pick three applications, use one suggested question each, "Zapisz odpowiedź" → "Zapisane próby (1)".
4. "Pobierz wyniki" downloads `doroboty-przeglad-aplikacji.json` with that attempt. Then "Wyczyść" the test attempt.
5. Browser console (F12) has no red errors.

Roll back (section 4) if the page is blank, shows "Coś poszło nie tak", or the attempt cannot be saved or downloaded.

## 4. Roll back to the previous version

- Netlify: open the project → Manage → Build and deploy → Deploys → open the last good deploy → Publish deploy. The production URL serves it within seconds; nothing is rebuilt.
- After a rollback, check whether Netlify has stopped auto publishing. If it has, turn auto publishing back on once the fix is pushed, otherwise later pushes will not go live.
- Alternative: revert the bad commit on `main` and push; Netlify builds and publishes the reverted version.
- Data impact: none on the server. Attempts stay in visitors' browsers. Storage keys are versioned (`doroboty.screening-review.v1`, `doroboty.prototype.v1`); a release that changes their shape must bump the version and be tested against an export first.

Source: https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/ (rollbacks and auto publishing).

## 5. When something breaks

1. Diagnose: open the production URL in a private window. Check the Netlify deploy log (Deploys → the deploy) and the browser console. The app shows "Coś poszło nie tak" instead of a blank page after a render error and logs only the error name and message.
2. Restore service: roll back (section 4). Then fix locally, run section 1 and push to `main`.
3. Recover E2 results: the only copy of an attempt is the visitor's browser and the downloaded JSON. After every E2 session ask the recruiter to click "Pobierz wyniki" and send the file before closing the browser; only then "Wyczyść". If a session's file is missing, ask the recruiter to reopen the same link in the same browser and download again.
4. Communicate: tell the course instructor or the recruiter what happened, whether their saved answers are safe, and when to retry.
