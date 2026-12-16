import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  // 현재 기기에서만 로그아웃한다.
  const { error } = await supabase.auth.signOut({ scope: "local" });

  if (error) {
    console.error("로그아웃 처리 실패:", error.code, error.status);
    return NextResponse.json(
      { error: "로그아웃 중 오류가 발생했습니다. 다시 시도해 주세요." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
