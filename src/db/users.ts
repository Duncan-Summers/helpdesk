import { sql } from './client';
import type { User, UserRole } from '../types';

export async function getUserById(id: string): Promise<User | null> {
  const result = await sql`SELECT * FROM users WHERE id = ${id}`;
  return (result.rows[0] as User) ?? null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const result = await sql`SELECT * FROM users WHERE email = ${email}`;
  return (result.rows[0] as User) ?? null;
}

export async function listUsers(role?: UserRole): Promise<User[]> {
  const result = await sql`
    SELECT * FROM users
    WHERE (${role ?? null}::text IS NULL OR role = ${role ?? null}::text)
    ORDER BY name ASC
  `;
  return result.rows as User[];
}

export async function upsertUser(user: Pick<User, 'email' | 'name' | 'role' | 'department'>): Promise<User> {
  const { email, name, role, department } = user;
  const result = await sql`
    INSERT INTO users (email, name, role, department)
    VALUES (${email}, ${name}, ${role}, ${department ?? null})
    ON CONFLICT (email) DO UPDATE SET name = ${name}, department = ${department ?? null}
    RETURNING *
  `;
  return result.rows[0] as User;
}
