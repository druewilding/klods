import type { KlodsNode } from "klods-js";
import {
  bottomNav,
  bottomNavItem,
  bottomNavMore,
  code,
  folderIcon,
  homeIcon,
  p,
  pre,
  prose,
  searchIcon,
  userIcon,
} from "klods-js";

import { example } from "../../example.js";

export const label = "Bottom navigation";
export const anchor = "bottom-navigation";

export const examples: KlodsNode[] = [
  example({
    title: "Bottom navigation",
    description:
      "A few main pages within reach of a thumb. It's only there on narrow screens, along the bottom of the window. Here it's shown in place, on any screen.",
    render: () =>
      bottomNav([
        bottomNavItem({ href: "#", icon: homeIcon(), active: true }, "Home"),
        bottomNavItem({ href: "#", icon: folderIcon() }, "Projects"),
        bottomNavItem({ href: "#", icon: searchIcon() }, "Search"),
        bottomNavItem({ href: "#", icon: userIcon() }, "Profile"),
        bottomNavMore(),
      ]),
  }),

  example({
    title: "Bottom navigation — on a page",
    hideCode: true,
    render: () =>
      prose([
        p([
          "Put it in ",
          code("page"),
          ", after everything else. ",
          code("bottomNavMore"),
          " opens the sidebar, where the rest of the pages are, so the header doesn't need a ",
          code("sidebarToggle"),
          ".",
        ]),
        pre(
          code(`page({ sidebar: true }, [
  header(strong("My app")),
  sidebar(nav(navList([ … ]))),
  content([ … ]),
  bottomNav([
    bottomNavItem({ href: "/", icon: homeIcon(), active: true }, "Home"),
    bottomNavItem({ href: "/projects", icon: folderIcon() }, "Projects"),
    bottomNavMore(),
  ]),
])`)
        ),
        p([
          "The page and its toasts keep clear of it. For anything of your own that sticks to the bottom of the window, use ",
          code("bottom: var(--klods-bottom-inset)"),
          ". It's the height of the navigation while it's there. When it isn't, it's 0, or the height of the phone's own bar if your page goes behind that.",
        ]),
        p([
          "For a page that goes all the way to the phone's edges, behind its notch and its own bar, add ",
          code("viewport-fit=cover"),
          " to its viewport meta tag. The header, sidebar, content, footer and navigation all keep their words clear of them.",
        ]),
      ]),
  }),
];
