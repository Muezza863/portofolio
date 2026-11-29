import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const adminHost = process.env.NEXT_PUBLIC_ADMIN_HOST;
  const isAdminHost = host.startsWith("admin.") || (!!adminHost && host === adminHost);
  const { pathname } = request.nextUrl;

  // Rule 1 [PRD 2.1]: Public host accessing /admin path must return 404
  if (!isAdminHost && pathname.startsWith("/admin")) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), {
      status: 404,
    });
  }

  // Rule 2 [PRD 2.1]: Admin host with path already starting with /admin -> return 404 (prevent duplicate URL)
  if (isAdminHost && pathname.startsWith("/admin")) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), {
      status: 404,
    });
  }

  // Rule 3 [PRD 2.1]: Admin host routing
  if (isAdminHost) {
    // Rewrite /x to /admin/x
    const rewritePath = `/admin${pathname === "/" ? "" : pathname}`;
    const rewriteUrl = new URL(rewritePath, request.url);

    // Forward current admin pathname in request headers for layout protection
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-admin-pathname", pathname);

    // Refresh Supabase session and check user
    const { response, user } = await updateSession(request, rewriteUrl, requestHeaders);

    // X-Robots-Tag header [PRD 2.1]
    response.headers.set("X-Robots-Tag", "noindex, nofollow");

    const isLoginPage = pathname === "/login";

    // If not authenticated and not on /login, redirect to /login
    if (!user && !isLoginPage) {
      const loginUrl = new URL("/login", request.url);
      const redirectResponse = NextResponse.redirect(loginUrl);
      redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirectResponse;
    }

    // If authenticated and on /login, redirect to dashboard /
    if (user && isLoginPage) {
      const dashboardUrl = new URL("/", request.url);
      const redirectResponse = NextResponse.redirect(dashboardUrl);
      redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
      return redirectResponse;
    }

    return response;
  }

  // Public domain: continue as normal
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|pdf)$).*)",
  ],
};
