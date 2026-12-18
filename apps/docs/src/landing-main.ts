// The landing page's entry. Import the SCSS source directly, as the docs do.
import "klods-css/src/klods.scss";
import "./site.css";
import "./landing.css";

import { initDemo, landing } from "./landing.js";
import { themeFromUrl } from "./site-header.js";

// A theme for the whole page from the URL, as in the docs
const theme = themeFromUrl();
if (theme) document.documentElement.setAttribute("data-theme", theme);
else document.documentElement.removeAttribute("data-theme");

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Missing #app root");
// Replace the pre-rendered page with one that has its event handlers
root.replaceChildren(landing(theme).render());
initDemo();

// The docs used to live here, so a link to one of their sections, like
// /klods/#toolbar, goes on to the same section in the docs. A link to a
// section of this page, like #used-in, stays.
const id = (() => {
  try {
    return decodeURIComponent(location.hash.slice(1));
  } catch {
    return "";
  }
})();
if (id && !document.getElementById(id)) location.replace(`docs/${location.search}${location.hash}`);
