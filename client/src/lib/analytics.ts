import posthog from "posthog-js";
import { getVisitorId } from "./visitorId";

const POSTHOG_KEY = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN as
  | string
  | undefined;
const POSTHOG_HOST =
  (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ||
  "https://us.i.posthog.com";

let initialized = false;

/** Init PostHog and identify with our durable visitor_id (no-op without env key). */
export function initAnalytics(): void {
  if (initialized || !POSTHOG_KEY) return;
  initialized = true;

  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    person_profiles: "identified_only",
    // Pageviews for Web Analytics; custom track() for product signals.
    // Autocapture off to avoid duplicate click events (e.g. "clicked Continue"
    // alongside category_continue).
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false,
  });

  posthog.identify(getVisitorId());
}

type TrackProperty =
  | string
  | number
  | boolean
  | null
  | undefined
  | string[]
  | number[];

export function track(
  event: string,
  properties?: Record<string, TrackProperty>,
  options?: { sendInstantly?: boolean },
): void {
  if (!POSTHOG_KEY) return;
  if (options?.sendInstantly) {
    posthog.capture(event, properties, {
      send_instantly: true,
      transport: "sendBeacon",
    });
    return;
  }
  posthog.capture(event, properties);
}

/** Attach person properties without changing the visitor distinct id. */
export function identifyVisitor(
  properties?: Record<string, string | number | boolean | null>,
): void {
  if (!POSTHOG_KEY) return;
  posthog.identify(getVisitorId(), properties);
}

export { posthog };
