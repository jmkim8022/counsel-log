import { NextResponse, type NextRequest } from "next/server";
import { dbError, requireSession, validationError } from "@/lib/api";
import { parseProgress } from "@/lib/counseling";
import { PROGRESS_OPTIONS, statsSchema } from "@/lib/validation";

const BATCH_SIZE = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const koreanMidnight = (date: string) => Date.parse(`${date}T00:00:00+09:00`);

// 상담진행사항별 건수. 한 상담에 여러 항목이 있으면 항목마다 1건씩 센다.
export async function GET(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { searchParams } = request.nextUrl;
  const parsed = statsSchema.safeParse({
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
  });
  if (!parsed.success) return validationError(parsed.error);
  const { from, to } = parsed.data;

  const counts = new Map<string, number>(
    PROGRESS_OPTIONS.map((option) => [option, 0]),
  );
  let none = 0; // 선택한 항목이 없는 상담
  let other = 0; // 체크 방식 이전에 글로 입력한 상담
  let total = 0;
  let lastId = 0;

  // Supabase가 한 번에 돌려주는 행 수에 제한이 있어 나누어 읽는다.
  // 읽는 도중 기록이 바뀌어도 밀리지 않도록 행 수가 아닌 마지막 id부터 이어 읽는다.
  while (true) {
    let query = session.supabase
      .from("counselings")
      .select("id, progress")
      .eq("user_id", session.userId)
      .gt("id", lastId)
      .order("id")
      .limit(BATCH_SIZE);
    if (from) {
      query = query.gte(
        "counseled_at",
        new Date(koreanMidnight(from)).toISOString(),
      );
    }
    if (to) {
      // 종료일 하루 전체를 포함한다.
      query = query.lt(
        "counseled_at",
        new Date(koreanMidnight(to) + DAY_MS).toISOString(),
      );
    }

    const { data, error } = await query;
    if (error) return dbError(error);
    if (data.length === 0) break;

    for (const { progress } of data) {
      const items = parseProgress(progress);
      if (items === null) other += 1;
      else if (items.length === 0) none += 1;
      else {
        for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);
      }
    }
    total += data.length;
    lastId = data[data.length - 1].id;
  }

  return NextResponse.json({
    data: {
      total,
      progress: Array.from(counts, ([name, count]) => ({ name, count })),
      none,
      other,
    },
  });
}
