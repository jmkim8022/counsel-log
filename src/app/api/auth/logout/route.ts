import { NextResponse } from "next/server";
import { unauthorized } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { isAuthUnavailable } from "@/lib/supabase/shared";

export async function POST() {
  const supabase = await createClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();

  // 인증 서버에 연결할 수 없어도 이 기기에서는 로그아웃할 수 있게 한다.
  if (!data?.claims && !isAuthUnavailable(claimsError)) return unauthorized();

  // local: 현재 기기의 세션(쿠키)을 먼저 지운 뒤 서버에 토큰 폐기를 요청한다.
  // 폐기 요청만 실패한 경우 이미 로그아웃된 상태이므로 기록만 남긴다.
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error("토큰 폐기 실패:", error.code, error.status);

  return NextResponse.json({ ok: true });
}
