import { ENV } from "./env.js";

type CaptureProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

/**
 * Capture a server event and wait for PostHog to accept it.
 * Payment events must not be dropped when a serverless function freezes
 * after the response is sent.
 */
export async function captureServerEvent(
  event: string,
  distinctId: string | null | undefined,
  properties?: CaptureProperties,
): Promise<void> {
  if (!ENV.posthogKey || !distinctId) return;

  const host = ENV.posthogHost.replace(/\/$/, "");
  try {
    await fetch(`${host}/capture/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: ENV.posthogKey,
        event,
        distinct_id: distinctId,
        properties: {
          ...properties,
          $lib: "airbnb-gems-server",
        },
      }),
    });
  } catch (error) {
    console.warn("[PostHog] capture failed:", error);
  }
}
