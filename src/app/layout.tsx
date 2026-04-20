import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { getCurrentUser } from '@/lib/currentUser';
import { isAgent } from '@/lib/auth';
import { RoleSwitcher } from '@/components/RoleSwitcher';

export const metadata: Metadata = {
  title: 'CARDON Helpdesk',
  description: 'Internal IT support ticketing',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const agent = isAgent(user);

  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link href={agent ? '/dashboard' : '/my-tickets'} className="text-lg font-semibold">
              CARDON Helpdesk
            </Link>

            <nav className="flex items-center gap-4 text-sm">
              {agent ? (
                <>
                  <Link href="/dashboard" className="hover:text-blue-600">Dashboard</Link>
                  <Link href="/tickets"   className="hover:text-blue-600">All tickets</Link>
                </>
              ) : (
                <Link href="/my-tickets" className="hover:text-blue-600">My tickets</Link>
              )}
              <Link href="/tickets/new" className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">
                New ticket
              </Link>

              <span className="mx-2 text-slate-300">|</span>
              <span className="text-xs text-slate-500">{user.name}</span>
              <RoleSwitcher currentRole={user.role} />
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
