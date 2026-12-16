import { NextResponse, type NextRequest } from "next/server";
import {
  dbError,
  notFound,
  readJson,
  requireSession,
  validationError,
} from "@/lib/api";
import { counselingIdSchema, counselingUpdateSchema } from "@/lib/validation";

type Context = RouteContext<"/api/counselings/[id]">;

export async function GET(_request: NextRequest, { params }: Context) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .select("*")
    .eq("id", id.data)
    .eq("user_id", session.userId)
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ data });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const parsed = counselingUpdateSchema.safeParse(await readJson(request));
  if (!parsed.success) return validationError(parsed.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id.data)
    .eq("user_id", session.userId)
    .select()
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ data });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const session = await requireSession();
  if (session instanceof NextResponse) return session;

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .delete()
    .eq("id", id.data)
    .eq("user_id", session.userId)
    .select("id")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ ok: true });
}
