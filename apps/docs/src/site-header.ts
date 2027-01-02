// The header and footer of the landing page and the docs
import type { KlodsAttrs, KlodsNode } from "klods-js";
import { a, cluster, el, externalLinkIcon, footer, header, link, mergeClasses, push, span, strong } from "klods-js";

declare const __KLODS_VERSION__: string;

export const GITHUB = "https://github.com/druewilding/klods";

export const ghostLink = ({ class: extraClass, ...props }: KlodsAttrs, label: string | KlodsNode[]) =>
  a({ ...props, class: mergeClasses("klods-button klods-button--ghost", extraClass as KlodsAttrs["class"]) }, label);

export const THEMES: Array<{ id: string; label: string }> = [
  { id: "", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "playful", label: "Playful" },
  { id: "brutalist", label: "Brutalist" },
];

/** The theme in the URL's `?theme=`, or "" (the system's) when it isn't one of ours. */
export function themeFromUrl(): string {
  const theme = new URLSearchParams(location.search).get("theme") ?? "";
  return THEMES.some((t) => t.id === theme) ? theme : "";
}

// The theme goes before the "#" of a link to a section
const withTheme = (href: string, theme = "") => (theme ? href.replace(/(?=#|$)/, `?theme=${theme}`) : href);

/**
 * A link to another page of the site that opens in the theme that's chosen.
 * Its address without the theme is kept in data-href, so updateThemeLinks()
 * can change it when the theme does.
 */
export const themeLink = (href: string, theme = "") => ({ href: withTheme(href, theme), "data-href": href });

export function updateThemeLinks(theme: string): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-href]")) {
    link.setAttribute("href", withTheme(link.dataset.href ?? "", theme));
  }
}

export type SiteHeaderProps = {
  /** The way back to the landing page: "./" from it, "../" from the docs. */
  root: string;
  /** The page it's on, which its link marks as the current one. */
  current?: "docs";
  /** The theme that's chosen, which the other pages open in too. */
  theme?: string;
  /** Something before the logo, like the docs' sidebar toggle. */
  leading?: KlodsNode;
};

export function siteHeader({ root, current, theme, leading }: SiteHeaderProps): KlodsNode {
  return header([
    leading,
    cluster({ gap: 2, class: "site-header__group" }, [
      link({ ...themeLink(root, theme), plain: true }, strong({ class: "site-logo" }, "klods")),
      span({ class: "klods-badge klods-hide-mobile site-version" }, `v${__KLODS_VERSION__}`),
    ]),
    push(),
    el("nav", { "aria-label": "klods" }, [
      cluster({ gap: 1, class: "site-header__group" }, [
        ghostLink(
          { ...themeLink(`${root}docs/`, theme), "aria-current": current === "docs" ? "page" : undefined },
          "Docs"
        ),
        ghostLink({ ...themeLink(`${root}vanilla.html`, theme), class: "klods-hide-mobile" }, "Vanilla HTML"),
        ghostLink({ href: GITHUB }, [span("GitHub"), externalLinkIcon({ size: "small" })]),
      ]),
    ]),
  ]);
}

export function siteFooter(): KlodsNode {
  return footer(
    { class: "site-footer" },
    span(["Made by ", a({ href: "https://www.druewilding.com/" }, "Drue Wilding")])
  );
}
