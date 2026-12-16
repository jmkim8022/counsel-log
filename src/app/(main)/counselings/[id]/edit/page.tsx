import type { Metadata } from "next";
import { Breadcrumb } from "@/components/breadcrumb";
import { CounselingEdit } from "@/components/counseling-edit";

export const metadata: Metadata = { title: "상담 수정 | 졸업생 상담일지" };

export default async function EditCounselingPage({
  params,
}: PageProps<"/counselings/[id]/edit">) {
  const { id } = await params;
  return (
    <>
      <Breadcrumb
        parents={[{ label: "상담상세", href: `/counselings/${id}` }]}
        current="상담수정"
      />
      <h1 className="mb-6 text-xl font-bold sm:text-2xl">상담 수정</h1>
      <CounselingEdit key={id} id={id} />
    </>
  );
}
