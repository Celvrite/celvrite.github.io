import { startReveal } from "./reveal.js?v=e7b760c4";
import { startToc } from "./toc.js?v=94e35ce0";
import { closeMenus, detectSystem } from "./platform.js?v=2070d5d4";

// Download: the card of the visitor's system stands out. The others stay as they are, and
// nothing changes for a phone or an unknown system.
const card = document.querySelector(`[data-system="${detectSystem(navigator)}"]`);
if (card) {
  card.classList.add("is-mine");
  card.querySelector(".badge").hidden = false;
}

closeMenus(document);
startReveal();
startToc();
