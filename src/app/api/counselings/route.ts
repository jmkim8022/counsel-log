import { NextResponse, type NextRequest } from "next/server";
import {
  dbError,
  errorResponse,
  readJson,
  requireSession,
  validationError,
} from "@/lib/api";
import { PAGE_SIZE } from "@/lib/counseling";
import { counselingListSchema, counselingSchema } from "@/lib/validation";

// 목록 화면에 필요한 열만 보낸다.
const LIST_COLUMNS =
  "id, counseled_at, graduate_name, school, graduation_year, major, military_status, current_status";

export async function GET(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const { searchParams } = request.nextUrl;
  const parsed = counselingListSchema.safeParse({
    q: searchParams.get("q") ?? "",
    page: searchParams.get("page") ?? "1",
  });
  if (!parsed.success) return validationError(parsed.error);
  const { q, page } = parsed.data;

  const from = (page - 1) * PAGE_SIZE;
  let query = session.supabase
    .from("counselings")
    .select(LIST_COLUMNS, { count: "exact" })
    .eq("user_id", session.userId)
    .order("counseled_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (q) {
    // %, _ 를 와일드카드가 아닌 글자 그대로 검색한다.
    query = query.ilike("graduate_name", `%${q.replace(/[\\%_]/g, "\\$&")}%`);
  }

  const { data, count, error } = await query;
  // 전체 건수를 넘는 페이지를 요청한 경우
  if (error?.code === "PGRST103") {
    return errorResponse(404, "해당 페이지에 상담 기록이 없습니다.");
  }
  if (error) return dbError(error);

  return NextResponse.json({ data, total: count ?? 0 });
}

export async function POST(request: NextRequest) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const parsed = counselingSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .insert({ ...parsed.data, user_id: session.userId })
    .select()
    .single();
  if (error) return dbError(error);

  return NextResponse.json({ data }, { status: 201 });
}
