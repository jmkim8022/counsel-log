"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      // 401은 이미 세션이 끝난 상태이므로 로그아웃된 것으로 본다.
      if (res.ok || res.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }
    } catch {
      // 아래에서 공통으로 안내한다.
    }
    setPending(false);
    alert("로그아웃하지 못했습니다. 다시 시도해 주세요.");
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="shrink-0 rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      {pending ? "로그아웃 중..." : "로그아웃"}
    </button>
  );
}
