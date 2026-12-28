import { countText, DURATION, stateAt, typingTimes } from "./demo-timeline.js?v=76a3f38f";

/**
 * Demonstration: a Markdown note in both modes, then a PMD file. The page contains its final
 * state (the preview of the PMD file, changed), shown as it is without this script or when the
 * visitor asked for less motion.
 */
export function startDemo() {
  const root = document.getElementById("demo");
  const view = root?.querySelector(".demo-window");
  if (!view) return;

  const find = (selector) => root.querySelector(selector);
  const [counts, position, mode, toggle] = ["counts", "position", "mode", "toggle"].map((name) =>
    find(`.demo-${name}`),
  );
  const hours = [...view.querySelectorAll(".demo-hour")];
  const controls = find(".demo-controls");
  const [pauseButton, replayButton, modeButton] = controls.querySelectorAll("button");
  const plural = new Intl.PluralRules(document.documentElement.lang);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  // Every text of the source is split in two: what is typed, and the rest, invisible but
  // still taking its place. Lines wrap where they will wrap in the end: nothing moves.
  const segments = [];
  let source = "";
  const lines = [...view.querySelectorAll(".demo-source > div")].map((line, index) => {
    if (index > 0) source += "\n";
    const start = source.length;
    if (!line.firstChild) line.append("");
    const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node, i) => {
      let text = node.data.replace(/\s+/g, " ");
      if (i === 0) text = text.trimStart();
      if (i === nodes.length - 1) text = text.trimEnd();
      const typed = document.createElement("span");
      const rest = document.createElement("span");
      rest.className = "demo-rest";
      const box = node.parentElement.classList.contains("demo-box-source");
      node.replaceWith(typed, rest);
      segments.push({ start: source.length, text, typed, rest, box });
      source += text;
    });
    return start;
  });
  const times = typingTimes(source);
  const richText = [...view.querySelectorAll(".demo-rich [data-text]")]
    .map((e) => e.textContent.replace(/\s+/g, " ").trim())
    .join("\n");
  const bodyText = () =>
    [...view.querySelectorAll(".demo-body > div")]
      .map((e) => e.textContent.replace(/\s+/g, " ").trim())
      .join("\n");

  let elapsed = 0;
  let started = false;
  let paused = false;
  let chosenMode = null; // mode chosen by the visitor once the demonstration is over
  let last = null;
  let frame = 0;

  function render() {
    const state = stateAt(elapsed, times);
    const shown = chosenMode ?? state.mode;
    view.dataset.mode = shown;
    view.classList.toggle("shows-keys", state.keys);
    view.classList.toggle("is-ticked", state.ticked);
    view.classList.toggle("is-edited", state.hour === "after");
    for (const hour of hours) {
      hour.textContent = state.hour === "erased" ? "" : hour.dataset[state.hour];
      hour.classList.toggle("has-caret", !state.done);
    }

    const current = segments.findLast((s) => s.start <= state.typed);
    for (const segment of segments) {
      const text = segment.box && !state.ticked ? " " : segment.text;
      const length = Math.max(0, state.typed - segment.start);
      segment.typed.textContent = text.slice(0, length);
      segment.rest.textContent = text.slice(length);
      segment.typed.classList.toggle("has-caret", segment === current && raw);
    }

    const raw = shown === "raw";
    const pmd = shown === "preview" || shown === "body";
    // Celvrite counts the body of a PMD file as it is written, in both of its views.
    const { words, characters } = countText(
      pmd ? bodyText() : raw ? source.slice(0, state.typed) : richText,
    );
    const label = (count, name) => `${count} ${counts.dataset[name + plural.select(count)]}`;
    counts.textContent = `${label(words, "word")}, ${label(characters, "character")}`;
    const line = lines.findLastIndex((start) => start <= state.typed);
    position.hidden = !raw;
    position.textContent = position.dataset.format
      .replace("{line}", line + 1)
      .replace("{column}", state.typed - lines[line] + 1);
    mode.textContent = mode.dataset[shown];
    toggle.textContent = toggle.dataset[pmd ? "pmd" : "markdown"];

    modeButton.textContent = modeButton.dataset[shown === "body" ? "preview" : "body"];
    pauseButton.textContent = pauseButton.dataset[paused ? "resume" : "pause"];
    pauseButton.setAttribute("aria-disabled", String(state.done));
    return state;
  }

  function tick(now) {
    // At most 100 ms at once: a tab left in the background resumes where it stopped.
    elapsed += Math.min(100, now - (last ?? now));
    last = now;
    frame = render().done ? 0 : requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    last = null;
    frame = started && !paused && elapsed < DURATION ? requestAnimationFrame(tick) : 0;
    render();
  }

  function finish() {
    started = true;
    paused = false;
    elapsed = DURATION;
    run();
  }

  pauseButton.addEventListener("click", () => {
    if (elapsed >= DURATION) return;
    paused = !paused;
    run();
  });
  replayButton.addEventListener("click", () => {
    started = true;
    paused = false;
    chosenMode = null;
    elapsed = 0;
    run();
  });
  modeButton.addEventListener("click", () => {
    // During the demonstration, the visitor takes over: straight to the end.
    chosenMode = view.dataset.mode === "body" ? "preview" : "body";
    finish();
  });

  function followPreference() {
    if (reduced.matches) finish();
    pauseButton.hidden = replayButton.hidden = reduced.matches;
  }
  reduced.addEventListener("change", followPreference);

  view.classList.add("is-playing");
  controls.hidden = false;
  followPreference();
  if (started) return;
  render();

  // Once only, when half of the window is visible, or when it fills half of the screen.
  const observer = new IntersectionObserver(
    ([entry]) => {
      const enough =
        entry.intersectionRatio >= 0.5 ||
        entry.intersectionRect.height >= (entry.rootBounds?.height ?? innerHeight) / 2;
      if (!entry.isIntersecting || !enough) return;
      observer.disconnect();
      if (started) return;
      started = true;
      run();
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5] },
  );
  observer.observe(view);
}
