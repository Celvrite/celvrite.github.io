import { startDemo } from "./demo.js?v=d3111634";
import { detectSystem } from "./platform.js?v=20779450";
import { startReveal } from "./reveal.js?v=e7b760c4";

// The labels are in the page (data-label-*), in its language. The address of the link
// is never changed: without this script, the button works the same.
const button = document.getElementById("download");
const label = button?.getAttribute(`data-label-${detectSystem(navigator)}`);
if (label) button.textContent = label;

startReveal();
startDemo();
