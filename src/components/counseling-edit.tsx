"use client";

import { CounselingForm } from "@/components/counseling-form";
import { ErrorMessage, Loading } from "@/components/ui";
import type { Counseling } from "@/lib/counseling";
import { useApiData } from "@/lib/use-api-data";

export function CounselingEdit({ id }: { id: string }) {
  const { data, error, retry } = useApiData<Counseling>(
    `/api/counselings/${encodeURIComponent(id)}`,
  );

  if (error) return <ErrorMessage message={error} onRetry={retry} />;
  if (!data) return <Loading />;
  return <CounselingForm counseling={data} />;
}
