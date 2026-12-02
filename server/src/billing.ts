// Billing adapter (ARCHITECTURE.md §1).
//
// Subscribing is TEST MODE in this build, exactly as in the original:
// startTrial / subscribePro / cancelSubscription record the subscription
// in reader_settings and no payment is processed. Real store billing
// (RevenueCat / App Store / Google Play) replaces test mode at launch.
//
// This module is the RevenueCat webhook seam: POST /webhooks/revenuecat
// verifies REVENUECAT_WEBHOOK_SECRET when set, otherwise the endpoint
// returns 503 BILLING_NOT_CONFIGURED. Entitlement mapping: the
// "pro" entitlement grants proAccess; a trial grants proAccess until
// trialEndsAt (see readSubscription in actions.ts).

export const PRO_ENTITLEMENT = "pro";

export function billingConfigured(): boolean {
  return Boolean(process.env.REVENUECAT_WEBHOOK_SECRET);
}

/** Verify a RevenueCat webhook request. Returns true when the secret is
 *  set and the Authorization header carries it (RevenueCat sends it as a
 *  Bearer token when configured). False otherwise — the caller maps that
 *  to 503 BILLING_NOT_CONFIGURED when no secret is configured at all. */
export function verifyRevenueCatWebhook(
  authorizationHeader: string | undefined,
): boolean {
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET;
  if (!secret) return false;
  if (!authorizationHeader) return false;
  const token = authorizationHeader.replace(/^Bearer\s+/i, "").trim();
  // Constant-time-ish comparison for a short shared secret.
  if (token.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) {
    diff |= token.charCodeAt(i) ^ secret.charCodeAt(i);
  }
  return diff === 0;
}

/** Map a RevenueCat webhook event type to a subscription status, or null
 *  when the event does not change entitlement. */
export function revenueCatEventToStatus(
  eventType: string,
): "pro" | "trial" | "none" | null {
  switch (eventType) {
    case "INITIAL_PURCHASE":
    case "RENEWAL":
    case "UNCANCELLATION":
    case "PRODUCT_CHANGE":
      return "pro";
    case "CANCELLATION":
    case "EXPIRATION":
      return "none";
    case "TRIAL_STARTED":
      return "trial";
    default:
      return null;
  }
}
