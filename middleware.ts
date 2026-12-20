// middleware.ts
// Auth sessions use the mobile Supabase project (cymvgxkxhpxjxdyeqcbr).
import { NextResponse }  from "next/server"
import type { NextRequest } from "next/server"
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs"

import { retiredHostRedirect } from "@/lib/retired-host"

export async function middleware(req: NextRequest) {
  // This project's Vercel address is retired for pages (lib/retired-host.ts):
  // forward before any session work. /api never reaches this (matcher).
  const retired = retiredHostRedirect(
    req.headers.get("host"),
    req.nextUrl.pathname,
    req.nextUrl.search,
  )
  if (retired) return NextResponse.redirect(retired, 301)

  const res      = NextResponse.next()
  // Refresh the mobile-project session. Pass the mobile URL/key explicitly so
  // this never depends on the ambiguous NEXT_PUBLIC_SUPABASE_URL.
  const supabase = createMiddlewareClient(
    { req, res },
    {
      supabaseUrl: process.env.NEXT_PUBLIC_MOBILE_SUPABASE_URL,
      supabaseKey: process.env.NEXT_PUBLIC_MOBILE_SUPABASE_ANON_KEY,
    }
  )
  await supabase.auth.getSession()
  return res
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api).*)"
  ],
}
