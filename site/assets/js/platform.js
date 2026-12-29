/**
 * Desktop system of the visitor, guessed from what the browser announces. Used only
 * for the download button of the home page and to mark one card of the download page: nothing is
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

/**
 * Home page: the button downloads the advised file of the visitor's system, and a link beside
 * it leads to the other files. Addresses and labels are in the page (data-href-*,
 * data-label-*). On a phone or an unknown system, the button still opens the download page.
 */
export function pointToFile(document, nav) {
  const button = document.getElementById("download");
  const system = detectSystem(nav);
  if (!button || !system) return;
  button.setAttribute("href", button.getAttribute(`data-href-${system}`));
  button.textContent = button.getAttribute(`data-label-${system}`);
  document.querySelector(".more-files").removeAttribute("hidden");
}

/** Download page: the menus close with Escape, or with a click elsewhere. They open without this. */
export function closeMenus(document) {
  const opened = () => document.querySelectorAll(".get-more[open]");
  document.addEventListener("click", (event) => {
    for (const menu of opened()) if (!menu.contains(event.target)) menu.removeAttribute("open");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    for (const menu of opened()) {
      if (menu.contains(document.activeElement)) menu.querySelector("summary").focus();
      menu.removeAttribute("open");
    }
  });
}
