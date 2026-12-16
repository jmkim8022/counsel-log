import type { Metadata } from "next";
import { Breadcrumb } from "@/components/breadcrumb";
import { CounselingDetail } from "@/components/counseling-detail";

export const metadata: Metadata = { title: "상담 상세 | 졸업생 상담일지" };

export default async function CounselingPage({
  params,
}: PageProps<"/counselings/[id]">) {
  const { id } = await params;
  return (
    <>
      <Breadcrumb current="상담상세" />
      <CounselingDetail key={id} id={id} />
    </>
  );
}
