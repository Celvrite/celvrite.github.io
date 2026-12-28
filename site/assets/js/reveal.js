/**
 * Sections appear while scrolling. The hidden state (`.reveal`) is set by this script
 * only: without it, or when the visitor asked for less motion, everything is visible.
 * What is on the screen when the page opens is never hidden.
 */
const TARGETS =
  ".section h2, .demo-window, .feature, .screenshots > li, .section-head, .card, .system, " +
  ".facts.tiles > div, .release";

export function startReveal() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("is-revealed");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  for (const target of document.querySelectorAll(TARGETS)) {
    if (target.getBoundingClientRect().top < innerHeight) continue;
    target.classList.add("reveal");
    observer.observe(target);
  }
}
