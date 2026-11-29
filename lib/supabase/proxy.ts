import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

export interface SessionResult {
  response: NextResponse;
  user: User | null;
}

export async function updateSession(
  request: NextRequest,
  rewriteUrl?: URL,
  requestHeaders?: Headers
): Promise<SessionResult> {
  const response = rewriteUrl
    ? NextResponse.rewrite(rewriteUrl, {
        request: requestHeaders ? { headers: requestHeaders } : { headers: request.headers },
      })
    : NextResponse.next(
        requestHeaders ? { request: { headers: requestHeaders } } : { request }
      );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase credentials are dummy or missing, return null user safely
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your-project.supabase.co")) {
    return { response, user: null };
  }

  try {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          // Ensure cookies are host-only [PRD 6.2]: no domain attribute specified
          cookiesToSet.forEach(({ name, value, options }) => {
            const cookieOptions = { ...options };
            delete cookieOptions.domain;
            response.cookies.set(name, value, cookieOptions);
          });
        },
      },
    });

    // IMPORTANT [PRD 2.1, 6.1]: Use getUser() instead of getSession()
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return { response, user };
  } catch (error) {
    console.error("Error refreshing Supabase session in proxy:", error);
    return { response, user: null };
  }
}
