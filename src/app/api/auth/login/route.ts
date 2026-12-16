import { NextResponse } from "next/server";
import { errorResponse, readJson, validationError } from "@/lib/api";
import { SUBMISSION_MODE } from "@/lib/submission";
import { createClient } from "@/lib/supabase/server";
import {
  AUTH_UNAVAILABLE_MESSAGE,
  isAuthUnavailable,
} from "@/lib/supabase/shared";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (SUBMISSION_MODE) {
    return errorResponse(403, "과제 제출 기간에는 로그인을 사용할 수 없습니다.");
  }

  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (!error) return NextResponse.json({ ok: true });

  if (error.code === "invalid_credentials") {
    return NextResponse.json(
      { error: "이메일 또는 비밀번호가 올바르지 않습니다." },
      { status: 401 },
    );
  }
  if (error.code === "email_not_confirmed") {
    return NextResponse.json(
      { error: "이메일 인증이 완료되지 않은 계정입니다." },
      { status: 403 },
    );
  }
  if (error.status === 429) {
    return NextResponse.json(
      { error: "시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요." },
      { status: 429 },
    );
  }

  console.error("로그인 처리 실패:", error.code, error.status);
  if (isAuthUnavailable(error)) {
    return NextResponse.json(
      { error: AUTH_UNAVAILABLE_MESSAGE },
      { status: 503 },
    );
  }
  return NextResponse.json(
    { error: "로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
    { status: 500 },
  );
}
