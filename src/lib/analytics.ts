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
    session_recording: {
      maskAllInputs: true,
      blockClass: PRIVATE_AREA_CLASS,
    },
  });
}
