// 화면에서 /api를 호출한다. 실패하면 사용자에게 보여줄 한국어 메시지를 담아 throw한다.
export async function apiRequest<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      cache: "no-store",
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new Error(
      "서버에 연결할 수 없습니다. 네트워크 상태를 확인해 주세요.",
    );
  }

  const json = await res.json().catch(() => null);
  if (res.status === 401) {
    throw new Error("로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
  if (!res.ok || !json) {
    throw new Error(
      json?.error ?? "오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
    );
  }
  return json as T;
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "오류가 발생했습니다.";
}
