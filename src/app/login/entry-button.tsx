"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorMessage, primaryButton } from "@/components/ui";
import { apiRequest, errorMessage } from "@/lib/api-client";

export function EntryButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleEnter() {
    setError("");
    setPending(true);
    try {
      await apiRequest("/api/auth/demo", "POST");
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(errorMessage(reason));
      setPending(false);
    }
  }

  return (
    <div className="mt-8 space-y-4">
      <button
        type="button"
        onClick={handleEnter}
        disabled={pending}
        className={`${primaryButton} w-full`}
      >
        {pending ? "입장 중..." : "과제 제출을 위한 입장"}
      </button>
      {error && <ErrorMessage message={error} />}
      <p className="text-center text-xs break-keep text-zinc-500">
        누구나 볼 수 있는 체험용입니다. 실제 개인정보를 입력하지 마세요.
      </p>
    </div>
  );
}
