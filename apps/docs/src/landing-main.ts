// The landing page's entry. Import the SCSS source directly, as the docs do.
import "klods-css/src/klods.scss";
import "./site.css";
import "./landing.css";

import { landing } from "./landing.js";

// A theme for the whole page from the URL, as in the docs
const theme = new URLSearchParams(location.search).get("theme");
if (theme) document.documentElement.setAttribute("data-theme", theme);
else document.documentElement.removeAttribute("data-theme");

const root = document.querySelector<HTMLDivElement>("#app");
if (!root) throw new Error("Missing #app root");
// Replace the pre-rendered page with one that has its event handlers
root.replaceChildren(landing().render());
