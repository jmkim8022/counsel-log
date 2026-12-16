"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ErrorMessage,
  inputClass,
  primaryButton,
  secondaryButton,
} from "@/components/ui";
import { apiRequest, errorMessage } from "@/lib/api-client";
import {
  parseProgress,
  toKoreanInputValue,
  type Counseling,
} from "@/lib/counseling";
import { MILITARY_STATUSES, PROGRESS_OPTIONS } from "@/lib/validation";

const fieldClass = `${inputClass} mt-1 block w-full min-w-0`;

// 숫자로 바꿀 수 없는 값은 그대로 보내 API가 오류를 안내하게 한다.
function parseYear(value: string) {
  const text = value.trim();
  if (!text) return null;
  const year = Number(text);
  return Number.isNaN(year) ? text : year;
}

function Label({
  text,
  required,
  children,
}: {
  text: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 text-sm font-medium">
      {text}
      {required && <span className="text-red-600"> (필수)</span>}
      {children}
    </label>
  );
}

// counseling이 있으면 수정, 없으면 등록.
export function CounselingForm({
  counseling,
  defaultCounseledAt,
}: {
  counseling?: Counseling;
  defaultCounseledAt?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const military = counseling?.military_status;
  // 목록에 없는 기존 값이 저장할 때 조용히 지워지지 않도록 선택지에 남긴다.
  const militaryOptions: string[] = [...MILITARY_STATUSES];
  const unlistedMilitary =
    military && !militaryOptions.includes(military) ? military : null;
  if (unlistedMilitary) militaryOptions.push(unlistedMilitary);

  const savedProgress = parseProgress(counseling?.progress ?? null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const progress = form.getAll("progress");
    const body = {
      ...Object.fromEntries(form),
      graduation_year: parseYear(String(form.get("graduation_year"))),
      // 목록에 없는 기존 값을 바꾸지 않았으면 보내지 않아 그대로 둔다.
      ...(unlistedMilitary &&
        form.get("military_status") === unlistedMilitary && {
          military_status: undefined,
        }),
      // 예전에 입력한 글이 있고 새로 선택한 항목이 없으면 보내지 않아 그대로 둔다.
      progress:
        savedProgress === null && progress.length === 0 ? undefined : progress,
    };
    setError("");
    setSaving(true);
    try {
      const { data } = await apiRequest<{ data: Counseling }>(
        counseling ? `/api/counselings/${counseling.id}` : "/api/counselings",
        counseling ? "PATCH" : "POST",
        body,
      );
      router.replace(`/counselings/${data.id}`);
    } catch (reason) {
      setError(errorMessage(reason));
      setSaving(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="max-w-3xl space-y-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Label text="상담일시" required>
          <input
            type="datetime-local"
            name="counseled_at"
            required
            defaultValue={
              counseling
                ? toKoreanInputValue(counseling.counseled_at)
                : defaultCounseledAt
            }
            className={fieldClass}
          />
        </Label>
        <Label text="이름" required>
          <input
            name="graduate_name"
            required
            maxLength={50}
            autoComplete="off"
            defaultValue={counseling?.graduate_name}
            className={fieldClass}
          />
        </Label>
        <Label text="졸업학교" required>
          <input
            name="school"
            required
            maxLength={100}
            defaultValue={counseling?.school}
            className={fieldClass}
          />
        </Label>
        <Label text="졸업년도">
          <input
            name="graduation_year"
            inputMode="numeric"
            maxLength={4}
            placeholder="예: 2024"
            defaultValue={counseling?.graduation_year ?? ""}
            className={fieldClass}
          />
        </Label>
        <Label text="전공">
          <input
            name="major"
            maxLength={100}
            defaultValue={counseling?.major ?? ""}
            className={fieldClass}
          />
        </Label>
        <Label text="군필여부">
          <select
            name="military_status"
            defaultValue={military ?? ""}
            className={fieldClass}
          >
            <option value="">선택 안 함</option>
            {militaryOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </Label>
      </div>
      <Label text="현재상황">
        <textarea
          name="current_status"
          rows={3}
          maxLength={2000}
          defaultValue={counseling?.current_status ?? ""}
          className={fieldClass}
        />
      </Label>
      <fieldset className="min-w-0">
        <legend className="text-sm font-medium">
          상담진행사항 (중복 선택 가능)
        </legend>
        {savedProgress === null && (
          <p className="mt-1 text-sm wrap-anywhere whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
            기존 기록: {counseling?.progress}
            {"\n"}항목을 선택해 저장하면 기존 기록이 선택한 항목으로 바뀝니다.
          </p>
        )}
        <div className="mt-2 grid gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">
          {PROGRESS_OPTIONS.map((option) => (
            <label
              key={option}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-300 px-3 py-2.5 text-sm has-checked:border-blue-600 has-checked:bg-blue-50 dark:border-zinc-700 dark:has-checked:bg-blue-950"
            >
              <input
                type="checkbox"
                name="progress"
                value={option}
                defaultChecked={savedProgress?.includes(option)}
                className="size-4 shrink-0 accent-blue-600"
              />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
      <Label text="상담내용">
        <textarea
          name="content"
          rows={8}
          maxLength={10000}
          defaultValue={counseling?.content ?? ""}
          className={fieldClass}
        />
      </Label>
      {error && <ErrorMessage message={error} />}
      <div className="flex justify-end gap-2">
        <Link
          href={counseling ? `/counselings/${counseling.id}` : "/"}
          className={secondaryButton}
        >
          취소
        </Link>
        <button type="submit" disabled={saving} className={primaryButton}>
          {saving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
