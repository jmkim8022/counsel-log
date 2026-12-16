import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 로그인 없이 접근할 수 있는 경로
const PUBLIC_PATHS = ["/login", "/api/auth/login"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // 인증 쿠키가 담긴 응답이 CDN에 캐시되지 않게 한다.
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 토큰을 검증하고, 만료되었으면 갱신한다.
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  if (!isLoggedIn && !PUBLIC_PATHS.includes(pathname)) {
    if (pathname.startsWith("/api/")) {
      return withAuthCookies(
        NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 }),
        response,
      );
    }
    return withAuthCookies(
      NextResponse.redirect(new URL("/login", request.url)),
      response,
    );
  }

  if (isLoggedIn && pathname === "/login") {
    return withAuthCookies(
      NextResponse.redirect(new URL("/", request.url)),
      response,
    );
  }

  return response;
}

// 갱신되거나 삭제된 인증 쿠키를 새 응답에도 그대로 전달한다.
function withAuthCookies(target: NextResponse, source: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((key) => {
    const value = source.headers.get(key);
    if (value) target.headers.set(key, value);
  });
  return target;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico$).*)"],
};
