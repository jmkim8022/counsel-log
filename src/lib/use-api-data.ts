"use client";

import { useEffect, useState } from "react";
import { apiRequest, errorMessage } from "@/lib/api-client";

// GET /api/... 의 응답을 불러온다. path가 바뀌는 곳에서는 key로 다시 마운트할 것.
export function useApiData<T>(path: string) {
  const [result, setResult] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<T>(path).then(
      (value) => active && setResult(value),
      (reason) => active && setError(errorMessage(reason)),
    );
    return () => {
      active = false;
    };
  }, [path, attempt]);

  function retry() {
    setError("");
    setAttempt((value) => value + 1);
  }

  return { result, error, retry };
}
