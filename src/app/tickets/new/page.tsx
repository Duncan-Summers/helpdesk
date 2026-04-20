import { NewTicketForm } from '@/components/NewTicketForm';
import { getCurrentUser } from '@/lib/currentUser';

export default async function NewTicketPage() {
  const user = await getCurrentUser();

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">New ticket</h1>
        <p className="text-sm text-slate-600">Submitting as {user.name} ({user.email})</p>
      </div>
      <NewTicketForm requesterId={user.id} />
    </div>
  );
}
