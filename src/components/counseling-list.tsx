"use client";

import Link from "next/link";
import { ErrorMessage, Loading } from "@/components/ui";
import { formatDateTime, type Counseling } from "@/lib/counseling";
import { useApiData } from "@/lib/use-api-data";

export function CounselingList({ q }: { q: string }) {
  const { data, error, retry } = useApiData<Counseling[]>(
    `/api/counselings${q ? `?q=${encodeURIComponent(q)}` : ""}`,
  );

  if (error) return <ErrorMessage message={error} onRetry={retry} />;
  if (!data) return <Loading />;
  if (data.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-12 text-center break-keep text-zinc-500 dark:border-zinc-700">
        {q ? "검색 결과가 없습니다." : "등록된 상담이 없습니다."}
      </p>
    );
  }

  return (
    <>
      {/* 모바일: 카드형 */}
      <ul className="space-y-3 md:hidden">
        {data.map((item) => (
          <li key={item.id}>
            <Link
              href={`/counselings/${item.id}`}
              className="block rounded-lg border border-zinc-200 p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate font-semibold">
                  {item.graduate_name}
                </span>
                <span className="shrink-0 text-xs text-zinc-500">
                  {formatDateTime(item.counseled_at)}
                </span>
              </div>
              <p className="mt-1 text-sm wrap-anywhere text-zinc-600 dark:text-zinc-400">
                {[
                  item.school,
                  item.graduation_year && `${item.graduation_year}년 졸업`,
                  item.major,
                  item.military_status,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {item.current_status && (
                <p className="mt-2 line-clamp-2 text-sm wrap-anywhere">
                  {item.current_status}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>

      {/* 데스크톱: 표 */}
      <div className="hidden overflow-x-auto rounded-lg border border-zinc-200 md:block dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 whitespace-nowrap text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              {[
                "상담일시",
                "이름",
                "졸업학교",
                "졸업년도",
                "전공",
                "군필여부",
                "현재상황",
              ].map((label) => (
                <th key={label} scope="col" className="px-4 py-3 font-medium">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {data.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                <td className="px-4 py-3 whitespace-nowrap">
                  {formatDateTime(item.counseled_at)}
                </td>
                <td className="max-w-40 truncate px-4 py-3">
                  <Link
                    href={`/counselings/${item.id}`}
                    className="font-semibold text-blue-700 hover:underline dark:text-blue-400"
                  >
                    {item.graduate_name}
                  </Link>
                </td>
                <td className="max-w-44 truncate px-4 py-3">{item.school}</td>
                <td className="px-4 py-3">{item.graduation_year ?? "-"}</td>
                <td className="max-w-36 truncate px-4 py-3">
                  {item.major ?? "-"}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {item.military_status ?? "-"}
                </td>
                <td className="max-w-48 truncate px-4 py-3">
                  {item.current_status ?? "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
