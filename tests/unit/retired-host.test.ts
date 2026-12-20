import { describe, expect, it } from "vitest"

import { retiredHostRedirect } from "@/lib/retired-host"

const OLD = "v0-modia-properties-mu.vercel.app"

describe("retired Vercel address forwards pages to skyball.us", () => {
  it("forwards a page to the same path, keeping the query", () => {
    expect(retiredHostRedirect(OLD, "/rules")).toBe("https://skyball.us/rules")
    expect(retiredHostRedirect(OLD, "/")).toBe("https://skyball.us/")
    expect(retiredHostRedirect(OLD, "/products/skyball-racket", "?ref=x")).toBe(
      "https://skyball.us/products/skyball-racket?ref=x",
    )
  })

  it("forwards robots.txt and sitemap.xml so the copy stops advertising itself", () => {
    expect(retiredHostRedirect(OLD, "/robots.txt")).toBe("https://skyball.us/robots.txt")
    expect(retiredHostRedirect(OLD, "/sitemap.xml")).toBe("https://skyball.us/sitemap.xml")
  })

  it("never forwards server routes — the Stripe webhook is delivered here", () => {
    expect(retiredHostRedirect(OLD, "/api/webhooks/stripe")).toBeNull()
    expect(retiredHostRedirect(OLD, "/api")).toBeNull()
  })

  it("keeps serving files such as images", () => {
    expect(retiredHostRedirect(OLD, "/qr-rules.png")).toBeNull()
  })

  it("ignores case and port, and leaves every other host alone", () => {
    expect(retiredHostRedirect("V0-Modia-Properties-Mu.vercel.app:443", "/faq")).toBe(
      "https://skyball.us/faq",
    )
    expect(retiredHostRedirect("localhost:3000", "/faq")).toBeNull()
    expect(retiredHostRedirect("v0-modia-properties-mu-git-dev-x.vercel.app", "/faq")).toBeNull()
    expect(retiredHostRedirect(null, "/faq")).toBeNull()
  })
})
