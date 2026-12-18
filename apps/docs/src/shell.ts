import type { KlodsNode } from "klods-js";
import {
  a,
  content,
  el,
  field,
  footer,
  option,
  page,
  section,
  select,
  sidebar,
  sidebarToggle,
  span,
  stack,
  toc,
  tocItem,
  tocLink,
  toggleSidebar,
} from "klods-js";

import { componentLinks, renderComponentsSection } from "./pages/components.js";
import { iconLinks, renderIconsSection } from "./pages/icons.js";
import { renderIntroSection } from "./pages/intro.js";
import { layoutLinks, renderLayoutSection } from "./pages/layout.js";
import { renderThemesSection, themesLinks } from "./pages/themes.js";
import { renderUtilitiesSection, utilityLinks } from "./pages/utilities.js";
import { GITHUB, siteHeader, vanillaHref } from "./site-header.js";

type SubLink = { label: string; anchor: string };
type Section = { id: string; title: string; render: () => KlodsNode; links?: SubLink[] };

const SECTIONS: Section[] = [
  { id: "intro", title: "Intro", render: renderIntroSection },
  { id: "layout", title: "Layout", render: renderLayoutSection, links: layoutLinks },
  { id: "utilities", title: "Utilities", render: renderUtilitiesSection, links: utilityLinks },
  { id: "components", title: "Components", render: renderComponentsSection, links: componentLinks },
  { id: "icons", title: "Icons", render: renderIconsSection, links: iconLinks },
  { id: "themes", title: "Themes", render: renderThemesSection, links: themesLinks },
];

const THEMES: Array<{ id: string; label: string }> = [
  { id: "", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "playful", label: "Playful" },
  { id: "brutalist", label: "Brutalist" },
];

// Sets the theme for the whole page, and keeps it in the URL, so a reload or
// a shared link opens in the same theme, as does the vanilla demo
function chooseTheme(event: Event) {
  const theme = (event.currentTarget as HTMLSelectElement).value;
  if (theme) document.documentElement.setAttribute("data-theme", theme);
  else document.documentElement.removeAttribute("data-theme");
  const params = new URLSearchParams(location.search);
  if (theme) params.set("theme", theme);
  else params.delete("theme");
  history.replaceState(null, "", `${location.pathname}${params.size ? `?${params}` : ""}${location.hash}`);
  const vanillaLink = document.getElementById("vanilla-link") as HTMLAnchorElement | null;
  if (vanillaLink) vanillaLink.href = vanillaHref("../", theme);
}

function themeSwitcher(initialTheme: string): KlodsNode {
  return field({ label: "Theme", id: "docs-theme" }, (id) =>
    select(
      { id, onChange: chooseTheme },
      THEMES.map((t) => option({ value: t.id, selected: t.id === initialTheme || undefined }, t.label))
    )
  );
}

function sectionTocItem(s: Section): KlodsNode {
  return tocItem([
    tocLink({ href: `#${s.id}` }, s.title),
    s.links?.length
      ? toc(
          { sub: true },
          s.links.map((l) => tocItem(tocLink({ href: `#${l.anchor}` }, l.label)))
        )
      : null,
  ]);
}

export function shell(initialTheme = ""): KlodsNode {
  return page({ sidebar: true, stickyHeader: true, class: "docs-shell" }, [
    siteHeader({
      root: "../",
      current: "docs",
      theme: initialTheme,
      leading: sidebarToggle({ onClick: (e: MouseEvent) => toggleSidebar(e.currentTarget as HTMLElement) }),
    }),
    sidebar(
      stack({ gap: 5 }, [
        themeSwitcher(initialTheme),
        el("nav", { "aria-label": "Sections" }, [toc(SECTIONS.map(sectionTocItem))]),
      ])
    ),
    content([
      stack(
        { gap: 7 },
        SECTIONS.map((s) => section({ id: s.id }, [s.render()]))
      ),
    ]),
    footer([span("klods · MIT · "), a({ href: GITHUB }, "github.com/druewilding/klods")]),
  ]);
}
