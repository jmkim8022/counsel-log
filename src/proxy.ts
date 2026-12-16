import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  authCookieOptions,
  isAuthUnavailable,
  toSessionCookie,
} from "@/lib/supabase/shared";

// 로그인 없이 접근할 수 있는 경로
const PUBLIC_PATHS = ["/login", "/api/auth/login", "/api/auth/demo"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: authCookieOptions,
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
            response.cookies.set(name, value, toSessionCookie(options)),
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
  const { data, error } = await supabase.auth.getClaims();
  const isLoggedIn = Boolean(data?.claims);
  const { pathname } = request.nextUrl;

  // 인증 서버 장애를 미로그인으로 안내하지 않는다. 로그아웃은 장애 중에도 허용한다.
  if (
    !isLoggedIn &&
    isAuthUnavailable(error) &&
    !PUBLIC_PATHS.includes(pathname)
  ) {
    console.error("인증 서버 연결 실패:", error?.code, error?.status);
    if (pathname === "/api/auth/logout") return response;
    return withAuthCookies(
      pathname.startsWith("/api/")
        ? NextResponse.json({ error: AUTH_UNAVAILABLE_MESSAGE }, { status: 503 })
        : new NextResponse(
            `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>졸업생 상담일지</title><p>${AUTH_UNAVAILABLE_MESSAGE}</p></html>`,
            {
              status: 503,
              headers: { "Content-Type": "text/html; charset=utf-8" },
            },
          ),
      response,
    );
  }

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
