import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * Protected route prefixes — any pathname starting with one of these
 * requires an authenticated Supabase session.
 */
const PROTECTED_PATHS = ['/dashboard', '/exam', '/results'] as const

/**
 * Pure helper that returns `true` when `pathname` falls under a protected
 * route prefix.  Exported so it can be exercised by property-based tests
 * (Task 5.3) without spinning up a full middleware context.
 */
export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PATHS.some((prefix) => pathname.startsWith(prefix))
}

export async function middleware(request: NextRequest) {
  // Start with a pass-through response; the Supabase SSR client may
  // attach refreshed session cookies to it via setAll().
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // First, write the updated cookies back onto the request so that
          // any downstream server code sees them.
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          // Re-create the response so it carries the new request headers.
          supabaseResponse = NextResponse.next({
            request,
          })
          // Then write the cookies onto the response so the browser stores them.
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Do not add any logic between createServerClient and
  // supabase.auth.getUser().  A simple mistake could make it very hard to
  // debug issues with users being randomly logged out.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    return NextResponse.redirect(loginUrl)
  }

  // Return the (possibly cookie-refreshed) response so the session stays alive.
  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     *   - _next/static  (static files)
     *   - _next/image   (image optimisation)
     *   - favicon.ico
     *   - common image extensions
     *
     * This keeps the middleware lightweight while still covering every
     * application route, including /api/* routes.
     */
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
