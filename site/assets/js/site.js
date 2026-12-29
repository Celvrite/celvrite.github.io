import { startDemo } from "./demo.js?v=d3111634";
import { pointToFile } from "./platform.js?v=2070d5d4";
import { startReveal } from "./reveal.js?v=e7b760c4";

pointToFile(document, navigator);
startReveal();
startDemo();
