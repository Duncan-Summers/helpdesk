import { redirect } from 'next/navigation';
import type { User, Ticket } from '@/types';

export function isAgent(user: Pick<User, 'role'>): boolean {
  return user.role === 'agent' || user.role === 'admin';
}

// Use on pages that must be agent/admin only. Redirects requesters to their portal.
export function requireAgent(user: Pick<User, 'role'>): void {
  if (!isAgent(user)) redirect('/my-tickets');
}

// A requester can only see tickets where they are the requester.
export function canViewTicket(user: Pick<User, 'id' | 'role'>, ticket: Pick<Ticket, 'requester_id'>): boolean {
  if (isAgent(user)) return true;
  return ticket.requester_id === user.id;
}
