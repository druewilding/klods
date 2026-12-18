// SSG entry point — runs under Node as a CJS bundle after the browser build.
//
// Rendering to a string doesn't touch the DOM: event handlers and
// initThemeBuilder only run in the browser.

import { landing } from "./landing.js";
import { shell } from "./shell.js";

/** Each page's HTML, by its file in dist. */
export function render(): Record<string, string> {
  return { "index.html": landing().toString(), "docs/index.html": shell().toString() };
}
