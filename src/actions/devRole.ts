'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

const ALLOWED = new Set(['admin', 'agent', 'requester']);

export async function setDevRole(role: string): Promise<void> {
  if (!ALLOWED.has(role)) return;
  cookies().set('dev-role', role, { httpOnly: true, sameSite: 'lax', path: '/' });
  revalidatePath('/', 'layout');
}
