import Form from "next/form";
import Link from "next/link";
import { CounselingList } from "@/components/counseling-list";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { q: rawQ, page: rawPage } = await searchParams;
  const q = (Array.isArray(rawQ) ? rawQ[0] : (rawQ ?? "")).trim();
  const page = (Array.isArray(rawPage) ? rawPage[0] : rawPage) || "1";

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold sm:text-2xl">상담 목록</h1>
        <Link href="/counselings/new" className={primaryButton}>
          새 상담
        </Link>
      </div>
      <Form key={`form-${q}`} action="/" role="search" className="my-5 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          maxLength={50}
          placeholder="이름으로 검색"
          aria-label="이름으로 검색"
          className={`${inputClass} min-w-0 flex-1 sm:max-w-xs`}
        />
        <button type="submit" className={secondaryButton}>
          검색
        </button>
      </Form>
      <CounselingList key={`list-${q}-${page}`} q={q} page={page} />
    </>
  );
}
