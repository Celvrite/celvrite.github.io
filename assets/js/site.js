import { startDemo } from "./demo.js";
import { detectSystem } from "./platform.js";
import { startReveal } from "./reveal.js";

// The labels are in the page (data-label-*), in its language. The address of the link
// is never changed: without this script, the button works the same.
const button = document.getElementById("download");
const label = button?.getAttribute(`data-label-${detectSystem(navigator)}`);
if (label) button.textContent = label;

startReveal();
startDemo();
