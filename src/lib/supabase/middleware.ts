import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, publicEnv } from "@/lib/env";

export async function updateSessionAndGuardRoutes(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  if (!isSupabaseConfigured()) {
    if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
      const previewRole = request.cookies.get("preview_admin_role")?.value;
      if (!previewRole) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("next", pathname);
        return NextResponse.redirect(loginUrl);
      }
    }
    return response;
  }

  const supabase = createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // 1. Check CMS-managed redirects on public routes (not /admin or /api)
  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api") && !pathname.startsWith("/_next")) {
    const normalizedPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
    const { data: redirectRule } = await supabase
      .from("redirects")
      .select("destination_path, status_code")
      .eq("source_path", normalizedPath)
      .eq("is_active", true)
      .maybeSingle();

    if (redirectRule?.destination_path) {
      const targetUrl = redirectRule.destination_path.startsWith("http")
        ? redirectRule.destination_path
        : new URL(redirectRule.destination_path, request.url);
      return NextResponse.redirect(targetUrl, redirectRule.status_code === 302 ? 302 : 301);
    }
  }

  // 2. Refresh user session & guard /admin/*
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (pathname.startsWith("/admin")) {
    const isLoginRoute = pathname === "/admin/login";

    if (!user && !isLoginRoute) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (user && !isLoginRoute) {
      const { data: adminProfile } = await supabase
        .from("admin_users")
        .select("id, is_active, mfa_required, admin_roles(slug)")
        .eq("id", user.id)
        .maybeSingle();

      if (!adminProfile || !adminProfile.is_active) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("error", "unauthorized");
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  return response;
}
