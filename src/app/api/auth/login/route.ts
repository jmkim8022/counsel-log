import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    const error = parsed.error.issues[0].path.length
      ? parsed.error.issues[0].message
      : "요청 형식이 올바르지 않습니다.";
    return NextResponse.json({ error }, { status: 400 });
  }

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
  return NextResponse.json(
    { error: "로그인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." },
    { status: 500 },
  );
}
