import { NextRequest, NextResponse } from 'next/server';
import { createComment, getCommentsByTicket } from '@/db/comments';

type Ctx = { params: { id: string } };

export async function GET(req: NextRequest, { params }: Ctx) {
  const include_internal = req.nextUrl.searchParams.get('include_internal') === 'true';
  const comments = await getCommentsByTicket(params.id, include_internal);
  return NextResponse.json(comments);
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const body = await req.json() as { author_id: string; body: string; internal?: boolean };
  if (!body.author_id || !body.body) {
    return NextResponse.json({ error: 'author_id and body are required' }, { status: 400 });
  }
  const comment = await createComment({
    ticket_id: params.id,
    author_id: body.author_id,
    body: body.body,
    internal: body.internal,
  });
  return NextResponse.json(comment, { status: 201 });
}
