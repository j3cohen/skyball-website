// The site moved to skyballglobal.com (2026-11) and skyball.us now forwards
// there page by page. This project's own Vercel address kept serving the old
// pages as an indexable copy, so search engines and AI tools still found and
// quoted it. Pages on that address now forward permanently to the same path
// on skyball.us, whose redirect map picks the right page on the new site.
//
// Server routes (/api/*) are NOT forwarded: the legacy Stripe webhook is
// delivered to this address and must keep answering here.

/** Hosts that only forward. Preview deployments and localhost are never listed. */
export const RETIRED_PAGE_HOSTS: ReadonlySet<string> = new Set(["v0-modia-properties-mu.vercel.app"])

export const RETIRED_PAGES_TARGET = "https://skyball.us"

const STATIC_FILE = /\.(?:png|jpe?g|gif|webp|svg|ico|pdf|mp4|mov|woff2?)$/i

/** Where a request for a page on a retired host should be sent, or null to serve it here. */
export function retiredHostRedirect(
  host: string | null | undefined,
  pathname: string,
  search = "",
): string | null {
  const h = (host ?? "").toLowerCase().split(":")[0]
  if (!RETIRED_PAGE_HOSTS.has(h)) return null
  if (pathname === "/api" || pathname.startsWith("/api/")) return null
  // Files from /public (logos, QR images) may still be linked from old emails
  // and printed material; they are not pages, so they keep being served.
  if (STATIC_FILE.test(pathname)) return null
  return `${RETIRED_PAGES_TARGET}${pathname}${search}`
}
