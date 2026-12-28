/**
 * Desktop system of the visitor, guessed from what the browser announces. Used only
 * for the label of the download button and to mark one card of the download page: nothing is
 * stored or sent.
 *
 * @param {{ userAgent?: string, maxTouchPoints?: number,
 *   userAgentData?: { platform?: string, mobile?: boolean } }} nav `navigator`
 * @returns {"windows" | "linux" | "macos" | null} null for phones, tablets and any
 *   system Celvrite does not run on
 */
export function detectSystem(nav) {
  const agent = nav.userAgent ?? "";
  if (nav.userAgentData?.mobile || /Android|iPhone|iPad|iPod|Mobile|CrOS/i.test(agent)) {
    return null;
  }
  const platform = nav.userAgentData?.platform || agent;
  if (/Windows/i.test(platform)) return "windows";
  // An iPad announces itself as a Mac: its touch screen tells them apart.
  if (/Mac/i.test(platform)) return (nav.maxTouchPoints ?? 0) > 1 ? null : "macos";
  if (/Linux/i.test(platform)) return "linux";
  return null;
}
