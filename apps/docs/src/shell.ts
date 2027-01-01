import type { KlodsNode } from "klods-js";
import {
  content,
  el,
  field,
  option,
  page,
  section,
  select,
  sidebar,
  sidebarToggle,
  stack,
  toc,
  tocItem,
  tocLink,
  toggleSidebar,
} from "klods-js";

import { chartLinks, renderChartsSection } from "./pages/charts.js";
import { componentLinks, renderComponentsSection } from "./pages/components.js";
import { iconLinks, renderIconsSection } from "./pages/icons.js";
import { renderIntroSection } from "./pages/intro.js";
import { layoutLinks, renderLayoutSection } from "./pages/layout.js";
import { renderThemesSection, themesLinks } from "./pages/themes.js";
import { renderUtilitiesSection, utilityLinks } from "./pages/utilities.js";
import { siteFooter, siteHeader, THEMES, updateThemeLinks } from "./site-header.js";

type SubLink = { label: string; anchor: string };
type Section = { id: string; title: string; render: () => KlodsNode; links?: SubLink[] };

const SECTIONS: Section[] = [
  { id: "intro", title: "Intro", render: renderIntroSection },
  { id: "layout", title: "Layout", render: renderLayoutSection, links: layoutLinks },
  { id: "utilities", title: "Utilities", render: renderUtilitiesSection, links: utilityLinks },
  { id: "components", title: "Components", render: renderComponentsSection, links: componentLinks },
  { id: "charts", title: "Charts", render: renderChartsSection, links: chartLinks },
  { id: "icons", title: "Icons", render: renderIconsSection, links: iconLinks },
  { id: "themes", title: "Themes", render: renderThemesSection, links: themesLinks },
];

// Sets the theme for the whole page, and keeps it in the URL, so a reload or
// a shared link opens in the same theme, as do the site's other pages
function chooseTheme(event: Event) {
  const theme = (event.currentTarget as HTMLSelectElement).value;
  if (theme) document.documentElement.setAttribute("data-theme", theme);
  else document.documentElement.removeAttribute("data-theme");
  const params = new URLSearchParams(location.search);
  if (theme) params.set("theme", theme);
  else params.delete("theme");
  history.replaceState(null, "", `${location.pathname}${params.size ? `?${params}` : ""}${location.hash}`);
  updateThemeLinks(theme);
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
    siteFooter(),
  ]);
}
