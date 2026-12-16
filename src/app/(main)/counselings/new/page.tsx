import type { Metadata } from "next";
import { Breadcrumb } from "@/components/breadcrumb";
import { CounselingForm } from "@/components/counseling-form";
import { toKoreanInputValue } from "@/lib/counseling";

export const metadata: Metadata = { title: "새 상담 | 졸업생 상담일지" };

export default function NewCounselingPage() {
  return (
    <>
      <Breadcrumb current="상담등록" />
      <h1 className="mb-6 text-xl font-bold sm:text-2xl">새 상담 등록</h1>
      <CounselingForm defaultCounseledAt={toKoreanInputValue()} />
    </>
  );
}
