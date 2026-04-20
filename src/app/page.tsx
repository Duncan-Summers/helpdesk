import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/currentUser';
import { isAgent } from '@/lib/auth';

export default async function Home() {
  const user = await getCurrentUser();
  redirect(isAgent(user) ? '/dashboard' : '/my-tickets');
}
