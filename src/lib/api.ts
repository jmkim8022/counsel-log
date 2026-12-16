import { NextResponse } from "next/server";
import type { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export function errorResponse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

export const unauthorized = () => errorResponse(401, "로그인이 필요합니다.");

export const notFound = () =>
  errorResponse(404, "상담일지를 찾을 수 없습니다.");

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

// 상담 내용이 섞일 수 있는 details는 로그에 남기지 않는다.
export function dbError(error: { code: string; message: string }) {
  console.error("DB 오류:", error.code, error.message);
  return errorResponse(
    500,
    "데이터 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
  );
}

// 로그인한 사용자의 Supabase 클라이언트와 id. 로그인하지 않았으면 null.
export async function getSession() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ? { supabase, userId: data.claims.sub } : null;
}
