import { createBrowserClient } from "@supabase/ssr";

// 세션 쿠키가 httpOnly이므로 이 클라이언트는 로그인 상태를 알 수 없다.
// 로그인이 필요한 데이터는 반드시 /api를 거칠 것.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
