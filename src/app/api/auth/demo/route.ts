import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/api";
import { SUBMISSION_MODE } from "@/lib/submission";
import { createClient } from "@/lib/supabase/server";

// 과제 제출용 입장: 서버에 설정된 전용 계정으로 로그인한다.
export async function POST() {
  if (!SUBMISSION_MODE) {
    return errorResponse(404, "지금은 사용할 수 없는 기능입니다.");
  }

  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!email || !password) {
    console.error("DEMO_EMAIL 또는 DEMO_PASSWORD 환경변수가 없습니다.");
    return errorResponse(503, "입장용 계정이 아직 설정되지 않았습니다.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("입장 처리 실패:", error.code, error.status);
    return errorResponse(
      503,
      "지금은 입장할 수 없습니다. 잠시 후 다시 시도해 주세요.",
    );
  }

  return NextResponse.json({ ok: true });
}
