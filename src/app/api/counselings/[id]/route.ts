import { NextResponse, type NextRequest } from "next/server";
import {
  dbError,
  getSession,
  notFound,
  unauthorized,
  validationError,
} from "@/lib/api";
import { counselingIdSchema, counselingUpdateSchema } from "@/lib/validation";

type Context = RouteContext<"/api/counselings/[id]">;

export async function GET(_request: NextRequest, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .select("*")
    .eq("id", id.data)
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ data });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const body = await request.json().catch(() => null);
  const parsed = counselingUpdateSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", id.data)
    .select()
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ data });
}

export async function DELETE(_request: NextRequest, { params }: Context) {
  const session = await getSession();
  if (!session) return unauthorized();

  const id = counselingIdSchema.safeParse((await params).id);
  if (!id.success) return validationError(id.error);

  const { data, error } = await session.supabase
    .from("counselings")
    .delete()
    .eq("id", id.data)
    .select("id")
    .maybeSingle();
  if (error) return dbError(error);
  if (!data) return notFound();

  return NextResponse.json({ ok: true });
}
