/**
 * Light or dark theme. Loaded by every page in its <head>, and not as a module: it runs before
 * the page is drawn, which never appears in the wrong theme. Without it, the style follows
 * the system and there is no button.
 *
 * The only thing kept on the device is the theme that the visitor forces ("light" or "dark").
 * Following the system again removes it.
 */
(() => {
  const root = document.documentElement;
  const systemIsDark = matchMedia("(prefers-color-scheme: dark)");
  let button = null;
  let forced = null;
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") forced = saved;
  } catch {
    // Storage refused by the browser: the choice lasts as long as the page.
  }

  function show() {
    if (forced) root.dataset.theme = forced;
    else delete root.dataset.theme;
    if (!button) return;
    // What the next click does; its texts are in the page, in its language.
    const next = forced ? "system" : systemIsDark.matches ? "light" : "dark";
    const label = button.getAttribute(`data-label-${next}`);
    button.dataset.next = next;
    button.title = label;
    button.setAttribute("aria-label", label);
  }

  function change() {
    forced = forced ? null : systemIsDark.matches ? "light" : "dark";
    try {
      if (forced) localStorage.setItem("theme", forced);
      else localStorage.removeItem("theme");
    } catch {
      // Same as above.
    }
    show();
  }

  root.dataset.script = ""; // keeps the place of the button: nothing moves when it appears
  show();
  systemIsDark.addEventListener("change", show);
  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector(".theme-toggle");
    button.addEventListener("click", change);
    show();
    button.hidden = false;
  });
})();
