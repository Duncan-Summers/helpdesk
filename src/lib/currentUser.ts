import { cookies } from 'next/headers';
import { getUserByEmail, upsertUser } from '@/db/users';
import type { User, UserRole } from '@/types';

const DEV_PROFILES: Record<string, { email: string; name: string; role: UserRole; department: string | null }> = {
  admin:     { email: 'dsummers@cardon.us',  name: 'Duncan Summers (Admin)',  role: 'admin',     department: 'IT' },
  agent:     { email: 'agent@cardon.us',     name: 'Sam Agent',               role: 'agent',     department: 'IT' },
  requester: { email: 'jane.doe@cardon.us',  name: 'Jane Doe (Employee)',     role: 'requester', department: 'Operations' },
};

// Placeholder for auth. Reads a `dev-role` cookie to simulate different users;
// replace this with Azure AD / NextAuth session lookup before production.
export async function getCurrentUser(): Promise<User> {
  const roleCookie = cookies().get('dev-role')?.value;
  const profile = DEV_PROFILES[roleCookie ?? 'admin'] ?? DEV_PROFILES.admin;

  const existing = await getUserByEmail(profile.email);
  if (existing) return existing;

  return upsertUser(profile);
}
