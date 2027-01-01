// Internal utilities shared across component builders. Not exported from the public API.

// Converts a label string to a stable, URL-safe id segment.
// "Email address" → "email-address", "First name" → "first-name"
// Falls back to a djb2 hash when the label produces no alphanumeric slug
// (e.g. empty string or all-symbol text), keeping IDs deterministic.
export function slugId(prefix: string, text: string): string {
  const safe = text ?? "";
  const slug = safe
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (slug) return `${prefix}-${slug}`;
  let h = 5381;
  for (let i = 0; i < safe.length; i++) h = ((h << 5) + h + safe.charCodeAt(i)) | 0;
  return `${prefix}-${(h >>> 0).toString(36)}`;
}

/**
 * What `active` adds to a link besides its class, so that screen readers say
 * it's the current one: "location" for a section of the page, and "page" for
 * anything else. Pass your own `aria-current` to say something different.
 */
export function withAriaCurrent<P extends { active?: boolean; href?: unknown }>(props: P): P {
  if (!props.active) return props;
  const section = typeof props.href === "string" && /^#./.test(props.href);
  return { "aria-current": section ? "location" : "page", ...props };
}
