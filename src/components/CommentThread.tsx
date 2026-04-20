'use client';

import { useState, useTransition } from 'react';
import { addCommentAction } from '@/actions/tickets';
import type { Comment } from '@/types';

export function CommentThread({
  ticketId, comments, authorId, canMarkInternal,
}: {
  ticketId: string;
  comments: Comment[];
  authorId: string;
  canMarkInternal: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const res = await addCommentAction(formData);
      if (res.error) setError(res.error);
    });
  }

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {comments.length === 0 && <li className="text-sm text-slate-500 dark:text-slate-400">No comments yet.</li>}
        {comments.map(c => (
          <li key={c.id} className={`rounded border p-3 text-sm ${
            c.internal
              ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950'
              : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
          }`}>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{new Date(c.created_at).toLocaleString()}</span>
              {c.internal && <span className="font-semibold text-amber-700 dark:text-amber-400">INTERNAL NOTE</span>}
            </div>
            <div className="whitespace-pre-wrap">{c.body}</div>
          </li>
        ))}
      </ul>

      <form action={onSubmit} className="space-y-2 rounded border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
        <input type="hidden" name="ticket_id" value={ticketId} />
        <input type="hidden" name="author_id" value={authorId} />
        <textarea name="body" required rows={3}
          className="block w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
          placeholder="Add a reply…" />
        <div className="flex items-center justify-between">
          {canMarkInternal ? (
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <input type="checkbox" name="internal" value="true" />
              Internal note (not visible to requester)
            </label>
          ) : <span />}
          <button type="submit" disabled={isPending}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50">
            {isPending ? 'Sending…' : 'Post'}
          </button>
        </div>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </form>
    </div>
  );
}
