export const SMARTLINK_URL = "https://directyp.org/4/6d36e71fa17b2022492daad94e2d4520";
export const POPUNDER_SCRIPT_URL = "https://aarems.org/1/ca6eb1fdb1736bdb3886bc078ecd9a72";
export const SOCIALBAR_SCRIPT_URL = "https://bancadeltempoidea.org/14/306370f6d397e5b53f7da49018f04119";

const SMARTLINK_LAST_FIRED_KEY = "__vv_sl_last";

/**
 * Opens the Smartlink in a new tab inside a trusted user click handler.
 * Uses a cooldown (default 3s, or 0 when force=true) to avoid duplicate triggers
 * on rapid double-clicks while keeping every key interaction monetized.
 */
export function triggerSmartlink(options?: { force?: boolean; cooldownMs?: number }) {
  if (typeof window === "undefined") return;

  const cooldownMs = options?.force ? 0 : (options?.cooldownMs ?? 3000);
  const now = Date.now();

  try {
    if (cooldownMs > 0) {
      const last = Number(sessionStorage.getItem(SMARTLINK_LAST_FIRED_KEY) || "0");
      if (now - last < cooldownMs) return;
    }
    sessionStorage.setItem(SMARTLINK_LAST_FIRED_KEY, String(now));
  } catch {
    // sessionStorage may be blocked in strict privacy modes; still open the ad
  }

  window.open(SMARTLINK_URL, "_blank", "noopener,noreferrer");
}
