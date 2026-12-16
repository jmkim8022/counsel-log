import { PROGRESS_OPTIONS } from "@/lib/validation";

// 목록 한 페이지에 보여줄 건수
export const PAGE_SIZE = 20;

export type Counseling = {
  id: number;
  counseled_at: string;
  graduate_name: string;
  school: string;
  graduation_year: number | null;
  major: string | null;
  military_status: string | null;
  current_status: string | null;
  progress: string | null;
  content: string | null;
};

export type CounselingListItem = Omit<Counseling, "progress" | "content">;

// 저장된 상담진행사항을 선택 항목 목록으로 바꾼다.
// 체크 방식 이전에 자유롭게 입력한 글이면 null.
export function parseProgress(progress: string | null): string[] | null {
  if (!progress) return [];
  const items = progress.split(", ");
  const options: readonly string[] = PROGRESS_OPTIONS;
  return items.every((item) => options.includes(item)) ? items : null;
}

const dateTimeFormat = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatDateTime(iso: string) {
  return dateTimeFormat.format(new Date(iso));
}

// datetime-local 입력값(한국 시간, 분 단위). 인자가 없으면 현재 시각.
export function toKoreanInputValue(iso?: string) {
  const time = iso ? new Date(iso).getTime() : Date.now();
  return new Date(time + 9 * 60 * 60 * 1000).toISOString().slice(0, 16);
}
