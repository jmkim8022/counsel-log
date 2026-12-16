import Link from "next/link";

// 현재 위치 표시. 예: 홈 > 상담상세 > 상담수정
export function Breadcrumb({
  parents = [],
  current,
}: {
  parents?: { label: string; href: string }[];
  current: string;
}) {
  return (
    <nav aria-label="현재 위치" className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center text-zinc-600 dark:text-zinc-400">
        {[{ label: "홈", href: "/" }, ...parents].map(({ label, href }) => (
          <li key={href} className="flex items-center">
            <Link href={href} className="py-1 hover:underline">
              {label}
            </Link>
            <span aria-hidden="true" className="mx-2 text-zinc-400">
              &gt;
            </span>
          </li>
        ))}
        <li
          aria-current="page"
          className="py-1 font-medium text-zinc-900 dark:text-zinc-100"
        >
          {current}
        </li>
      </ol>
    </nav>
  );
}
