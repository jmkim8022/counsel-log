import { NextResponse, type NextRequest } from "next/server";
import { dbError, getSession, unauthorized, validationError } from "@/lib/api";
import { counselingSchema, counselingSearchSchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return unauthorized();

  const parsed = counselingSearchSchema.safeParse(
    request.nextUrl.searchParams.get("q") ?? "",
  );
  if (!parsed.success) return validationError(parsed.error);

  let query = session.supabase
    .from("counselings")
    .select("*")
    .order("counseled_at", { ascending: false })
    .order("id", { ascending: false });

  if (parsed.data) {
    // %, _ 를 와일드카드가 아닌 글자 그대로 검색한다.
    const keyword = parsed.data.replace(/[\\%_]/g, "\\$&");
    query = query.ilike("graduate_name", `%${keyword}%`);
  }

  const { data, error } = await query;
  if (error) return dbError(error);

  return NextResponse.json({ data });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return unauthorized();

  const body = await request.json().catch(() => null);
  const parsed = counselingSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .insert({ ...parsed.data, user_id: session.userId })
    .select()
    .single();
  if (error) return dbError(error);

  return NextResponse.json({ data }, { status: 201 });
}
