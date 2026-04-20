import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool } from '@neondatabase/serverless';

const here = dirname(fileURLToPath(import.meta.url));
const envPath = join(here, '..', '.env.local');
try {
  const env = readFileSync(envPath, 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch {}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const tables = await pool.query(`
  SELECT table_name FROM information_schema.tables
  WHERE table_schema = 'public' ORDER BY table_name
`);
console.log('Tables:', tables.rows.map(r => r.table_name).join(', '));

const sla = await pool.query('SELECT name, priority, response_hours, resolution_hours FROM sla_policies ORDER BY resolution_hours');
console.log('SLA policies seeded:', sla.rows.length);
for (const r of sla.rows) {
  console.log(`  ${r.priority.padEnd(9)} response=${r.response_hours}h  resolution=${r.resolution_hours}h`);
}

await pool.end();
