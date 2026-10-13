import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

// Runs before every /barista page:
// - keeps the barista's login fresh (Supabase stores the session in cookies), and
// - sends anyone who isn't logged in to /barista/login.
// The database's own security rules still protect the orders; this is just the front door.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Checks the login with Supabase (and refreshes it if needed).
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const onLoginPage = request.nextUrl.pathname === "/barista/login"

  if (!user && !onLoginPage) return redirectTo(request, "/barista/login", response)
  if (user && onLoginPage) return redirectTo(request, "/barista", response)

  return response
}

// Redirect, keeping any refreshed login cookies.
function redirectTo(request: NextRequest, path: string, from: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url))
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
  return redirect
}

export const config = {
  matcher: ["/barista", "/barista/:path*"],
}
