"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  dangerButton,
  ErrorMessage,
  Loading,
  secondaryButton,
} from "@/components/ui";
import { apiRequest, errorMessage } from "@/lib/api-client";
import {
  formatDateTime,
  parseProgress,
  type Counseling,
} from "@/lib/counseling";
import { useApiData } from "@/lib/use-api-data";

export function CounselingDetail({ id }: { id: string }) {
  const router = useRouter();
  const path = `/api/counselings/${encodeURIComponent(id)}`;
  const { result, error, retry } = useApiData<{ data: Counseling }>(path);
  const data = result?.data;
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  async function handleDelete() {
    if (
      !window.confirm("이 상담 기록을 삭제할까요? 삭제하면 되돌릴 수 없습니다.")
    ) {
      return;
    }
    setDeleteError("");
    setDeleting(true);
    try {
      await apiRequest(path, "DELETE");
      router.replace("/");
    } catch (reason) {
      setDeleteError(errorMessage(reason));
      setDeleting(false);
    }
  }

  if (!data) {
    return error ? (
      <ErrorMessage message={error} onRetry={retry} />
    ) : (
      <Loading />
    );
  }

  const summary = [
    ["상담일시", formatDateTime(data.counseled_at)],
    ["졸업학교", data.school],
    ["졸업년도", data.graduation_year],
    ["전공", data.major],
    ["군필여부", data.military_status],
  ];
  const progressItems = parseProgress(data.progress);
  const texts = [
    ["현재상황", data.current_status],
    ["상담내용", data.content],
  ];

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="min-w-0 text-xl font-bold wrap-anywhere sm:text-2xl">
          {data.graduate_name}
        </h1>
        <div className="flex gap-2">
          <Link href={`/counselings/${data.id}/edit`} className={secondaryButton}>
            수정
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className={dangerButton}
          >
            {deleting ? "삭제 중..." : "삭제"}
          </button>
        </div>
      </div>
      {deleteError && <ErrorMessage message={deleteError} />}
      <dl className="grid gap-4 rounded-lg border border-zinc-200 p-4 sm:grid-cols-2 sm:p-6 dark:border-zinc-800">
        {summary.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-zinc-500">{label}</dt>
            <dd className="mt-1 wrap-anywhere">{value ?? "-"}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="font-semibold">상담진행사항</h2>
        {progressItems?.length ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {progressItems.map((item) => (
              <li
                key={item}
                className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300"
              >
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 rounded-lg border border-zinc-200 p-4 wrap-anywhere whitespace-pre-wrap dark:border-zinc-800">
            {data.progress || "-"}
          </p>
        )}
      </section>
      {texts.map(([label, value]) => (
        <section key={label}>
          <h2 className="font-semibold">{label}</h2>
          <p className="mt-2 rounded-lg border border-zinc-200 p-4 wrap-anywhere whitespace-pre-wrap dark:border-zinc-800">
            {value ?? "-"}
          </p>
        </section>
      ))}
    </article>
  );
}
