'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { setDevRole } from '@/actions/devRole';

const ROLES = [
  { value: 'admin',     label: 'Admin' },
  { value: 'agent',     label: 'Agent' },
  { value: 'requester', label: 'Requester' },
];

export function RoleSwitcher({ currentRole }: { currentRole: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const role = e.target.value;
    startTransition(async () => {
      await setDevRole(role);
      router.push(role === 'requester' ? '/my-tickets' : '/dashboard');
      router.refresh();
    });
  }

  return (
    <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
      <span>dev role:</span>
      <select defaultValue={currentRole} onChange={onChange} disabled={isPending}
        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100">
        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
      </select>
    </label>
  );
}
