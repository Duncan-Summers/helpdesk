import { neon } from '@neondatabase/serverless';

const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  '';

if (!connectionString) {
  throw new Error('DATABASE_URL (or POSTGRES_URL) is not set');
}

// `fullResults: true` keeps the { rows, rowCount } shape the query layer expects.
export const sql = neon(connectionString, {
  fullResults: true,
  fetchOptions: { cache: 'no-store' },
});
