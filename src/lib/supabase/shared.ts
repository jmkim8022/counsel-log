import type { CookieOptions } from "@supabase/ssr";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";

// 세션 토큰을 브라우저 스크립트가 읽지 못하게 한다.
export const authCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};

// 라이브러리 기본값(400일) 대신 브라우저를 닫으면 사라지는 쿠키로 만든다.
// maxAge 0은 쿠키 삭제이므로 그대로 둔다.
export function toSessionCookie(options: CookieOptions): CookieOptions {
  return options.maxAge === 0 ? options : { ...options, maxAge: undefined };
}

// 로그인하지 않은 것이 아니라 인증 서버에 연결할 수 없는 상태인지 구분한다.
export function isAuthUnavailable(error: { status?: number } | null) {
  return (
    error !== null &&
    (isAuthRetryableFetchError(error) || (error.status ?? 0) >= 500)
  );
}

export const AUTH_UNAVAILABLE_MESSAGE =
  "로그인 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.";
