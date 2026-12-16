import { NextResponse } from "next/server";
import type { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  isAuthUnavailable,
} from "@/lib/supabase/shared";

export function errorResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export const unauthorized = () => errorResponse(401, "로그인이 필요합니다.");

export const notFound = () =>
  errorResponse(404, "상담일지를 찾을 수 없습니다.");

// JSON 요청만 받는다. 외부 사이트의 폼 전송(text/plain 등)은 null이 되어 400으로 처리된다.
export async function readJson(request: Request): Promise<unknown> {
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type?.toLowerCase() !== "application/json") return null;
  return request.json().catch(() => null);
}

export function validationError(error: z.ZodError) {
  const issue = error.issues[0];
  // 본문이 객체가 아닐 때는 zod 기본(영문) 메시지 대신 안내 문구를 쓴다.
  return errorResponse(
    400,
    issue.code === "invalid_type" && issue.path.length === 0
      ? "요청 형식이 올바르지 않습니다."
      : issue.message,
  );
}

// 상담 내용이 섞일 수 있는 details와, 입력값이 들어가는 데이터 형식 오류(22xxx)의
// message는 로그에 남기지 않는다.
export function dbError(error: { code: string; message: string }) {
  console.error(
    "DB 오류:",
    error.code,
    error.code?.startsWith("22") ? "" : error.message,
  );
  return errorResponse(
    500,
    "데이터 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
  );
}

// 로그인한 사용자의 Supabase 클라이언트와 id. 실패하면 그대로 반환할 오류 응답.
export async function requireSession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (data?.claims) return { supabase, userId: data.claims.sub };
  if (isAuthUnavailable(error)) {
    console.error("인증 서버 연결 실패:", error?.code, error?.status);
    return errorResponse(503, AUTH_UNAVAILABLE_MESSAGE);
  }
  return unauthorized();
}
