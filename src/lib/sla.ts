import type { TicketPriority } from '../types';

const DEFAULT_SLA_HOURS: Record<TicketPriority, number> = {
  critical: 4,
  high: 8,
  medium: 24,
  low: 72,
};

export function computeDueAt(resolutionHours: number, from = new Date()): Date {
  return new Date(from.getTime() + resolutionHours * 60 * 60 * 1000);
}

export function getDefaultResolutionHours(priority: TicketPriority): number {
  return DEFAULT_SLA_HOURS[priority];
}

export function isSlaBreached(due_at: Date | null): boolean {
  if (!due_at) return false;
  return new Date() > due_at;
}

export function minutesUntilBreach(due_at: Date | null): number | null {
  if (!due_at) return null;
  return Math.floor((due_at.getTime() - Date.now()) / 60000);
}
