// The header and footer of the landing page and the docs
import type { KlodsAttrs, KlodsNode } from "klods-js";
import { a, cluster, el, externalLinkIcon, footer, header, link, mergeClasses, push, span, strong } from "klods-js";

declare const __KLODS_VERSION__: string;

export const GITHUB = "https://github.com/druewilding/klods";

export const ghostLink = ({ class: extraClass, ...props }: KlodsAttrs, label: string | KlodsNode[]) =>
  a({ ...props, class: mergeClasses("klods-button klods-button--ghost", extraClass as KlodsAttrs["class"]) }, label);

/** The vanilla HTML demo, in the theme that's chosen, from the site's root. */
export const vanillaHref = (root: string, theme = "") => `${root}vanilla.html${theme ? `?theme=${theme}` : ""}`;

export type SiteHeaderProps = {
  /** The way back to the landing page: "./" from it, "../" from the docs. */
  root: string;
  /** The page it's on, which its link marks as the current one. */
  current?: "docs";
  /** The theme that's chosen, which the vanilla demo opens in too. */
  theme?: string;
  /** Something before the logo, like the docs' sidebar toggle. */
  leading?: KlodsNode;
};

export function siteHeader({ root, current, theme, leading }: SiteHeaderProps): KlodsNode {
  return header([
    leading,
    cluster({ gap: 2, class: "site-header__group" }, [
      link({ href: root, plain: true }, strong({ class: "site-logo" }, "klods")),
      span({ class: "klods-badge klods-hide-mobile" }, `v${__KLODS_VERSION__}`),
    ]),
    push(),
    el("nav", { "aria-label": "klods" }, [
      cluster({ gap: 1, class: "site-header__group" }, [
        ghostLink({ href: `${root}docs/`, "aria-current": current === "docs" ? "page" : undefined }, "Docs"),
        ghostLink({ id: "vanilla-link", href: vanillaHref(root, theme), class: "klods-hide-mobile" }, "Vanilla HTML"),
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
