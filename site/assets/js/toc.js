/**
 * Contents of the documentation: open beside the text, folded above it on a small screen, and
 * the section being read marked. Without this script, the contents still open and close.
 */
export function startToc() {
  const details = document.querySelector(".toc details");
  if (!details) return;

  const beside = matchMedia("(min-width: 62.01rem)");
  const follow = () => (details.open = beside.matches);
  beside.addEventListener("change", follow);
  if (beside.matches) follow();

  const links = new Map(
    [...details.querySelectorAll("a")].map((link) => [link.hash.slice(1), link]),
  );
  for (const link of links.values()) {
    // Above the text: folded again before going to the section.
    link.addEventListener("click", () => {
      if (!beside.matches) details.open = false;
    });
  }

  const visible = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      }
      const current = [...document.querySelectorAll(".docs .topic")].findLast((s) =>
        visible.has(s),
      );
      if (!current) return;
      const id = current.querySelector("h2").id;
      for (const [name, link] of links) {
        if (name === id) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    // A band in the upper third of the screen.
    { rootMargin: "-15% 0px -70% 0px" },
  );
  for (const section of document.querySelectorAll(".docs .topic")) observer.observe(section);
}
