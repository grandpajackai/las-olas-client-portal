/**
 * Public marketing site. The portal and the site are separate repositories,
 * so each can have its own GitHub Pages domain.
 */
export const MARKETING_SITE_ORIGIN = "https://lasolasym.com";

export function marketingUrl(path = "/"): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  if (suffix === "/") return `${MARKETING_SITE_ORIGIN}/`;
  return `${MARKETING_SITE_ORIGIN}${suffix.endsWith("/") ? suffix : `${suffix}/`}`;
}

export const MARKETING_ESTIMATE_URL = marketingUrl("/estimate");
