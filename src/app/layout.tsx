import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { getCurrentUser } from '@/lib/currentUser';
import { isAgent } from '@/lib/auth';
import { RoleSwitcher } from '@/components/RoleSwitcher';
import { DarkModeToggle } from '@/components/DarkModeToggle';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'CARDON Helpdesk',
  description: 'Internal IT support ticketing',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const agent = isAgent(user);

  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
        <ThemeProvider>
          <header className="border-b border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link href={agent ? '/dashboard' : '/my-tickets'} className="text-lg font-semibold">
                CARDON Helpdesk
              </Link>

              <nav className="flex items-center gap-4 text-sm">
                {agent ? (
                  <>
                    <Link href="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400">Dashboard</Link>
                    <Link href="/tickets"   className="hover:text-blue-600 dark:hover:text-blue-400">All tickets</Link>
                  </>
                ) : (
                  <Link href="/my-tickets" className="hover:text-blue-600 dark:hover:text-blue-400">My tickets</Link>
                )}
                <Link href="/tickets/new" className="rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700">
                  New ticket
                </Link>

                <span className="mx-1 text-slate-300 dark:text-slate-600">|</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{user.name}</span>
                <RoleSwitcher currentRole={user.role} />
                <DarkModeToggle />
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
