import posthog from "posthog-js";

/**
 * Product analytics (PostHog Cloud EU).
 *
 * Runs only when the build provides VITE_POSTHOG_KEY (set on the hosting
 * provider), so local development and automated tests send nothing.
 *
 * Privacy boundary:
 * - memory persistence: no cookies or localStorage identifiers, anonymous only;
 * - autocapture records clicks/pageviews but never input values;
 * - everything inside an element with the `ph-no-capture` class (all persona
 *   workspaces: profiles, CVs, applications, candidates) is excluded from
 *   autocapture and blocked in session recordings;
 * - session recordings mask every input.
 */
export const PRIVATE_AREA_CLASS = "ph-no-capture";

/** Query parameters that must not reach analytics (Netlify preview embed token). */
const STRIPPED_PARAMS = ["_nf_embed"];

function stripParams(url: string): string {
  try {
    const parsed = new URL(url);
    for (const param of STRIPPED_PARAMS) parsed.searchParams.delete(param);
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * The app uses hash routes, so the browser pathname is always "/". Rewrites
 * `$pathname` to the route inside the hash (`/#/oferty?x=1` -> `/oferty`) so web
 * analytics and paths can tell pages apart, and drops the Netlify embed token
 * from captured URLs.
 */
export function normalizeHashRouteProperties(
  properties: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...properties };
  for (const key of ["$current_url", "$referrer", "$initial_current_url"]) {
    const value = result[key];
    if (typeof value === "string") result[key] = stripParams(value);
  }
  const currentUrl = result.$current_url;
  if (typeof currentUrl === "string") {
    try {
      const hash = new URL(currentUrl).hash;
      if (hash.startsWith("#/")) {
        result.$pathname = hash.slice(1).split("?")[0] || "/";
      }
    } catch {
      // keep the SDK's pathname
    }
  }
  return result;
}

export function initAnalytics() {
  const key = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
  if (!key) return;
  posthog.init(key, {
    api_host:
      (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ?? "https://eu.i.posthog.com",
    defaults: "2025-11-30",
    persistence: "memory",
    person_profiles: "identified_only",
    autocapture: true,
    // Hash routes (/#/oferty): "history_change" only compares pathname, so hash
    // navigations would not produce pageviews.
    capture_pageview: { path: true, hash: true },
    capture_pageleave: true,
    before_send: (event) =>
      event ? { ...event, properties: normalizeHashRouteProperties(event.properties) } : event,
    session_recording: {
      maskAllInputs: true,
      blockClass: PRIVATE_AREA_CLASS,
    },
  });
}
