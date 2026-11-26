type Row = Record<string, unknown>
type Query = (text: string, params?: unknown[]) => Promise<Row[]>

const SCHEMA = `
CREATE TABLE IF NOT EXISTS groups (
  id text PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS members (
  id serial PRIMARY KEY,
  group_id text NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  name text NOT NULL
);
CREATE TABLE IF NOT EXISTS expenses (
  id serial PRIMARY KEY,
  group_id text NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  description text NOT NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  payer_id int NOT NULL REFERENCES members(id),
  is_settlement boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS expense_shares (
  expense_id int NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  member_id int NOT NULL REFERENCES members(id),
  amount bigint NOT NULL,
  PRIMARY KEY (expense_id, member_id)
);
CREATE INDEX IF NOT EXISTS expenses_group_idx ON expenses (group_id)`

// Neon (serverless Postgres) in production; PGlite (Postgres in WASM, stored in ./.pglite) locally.
async function connect(): Promise<Query> {
  let q: Query
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL // names the Vercel ↔ Neon integration sets
  if (url) {
    const { neon } = await import('@neondatabase/serverless')
    const sql = neon(url)
    q = (text, params = []) => sql.query(text, params) as Promise<Row[]>
  } else if (process.env.VERCEL) {
    throw new Error('No database: connect Neon in Vercel → Storage so DATABASE_URL is set, then redeploy.')
  } else {
    const { PGlite } = await import('@electric-sql/pglite')
    const db = new PGlite('./.pglite')
    q = async (text, params = []) => (await db.query<Row>(text, params)).rows
  }
  // ponytail: idempotent DDL on cold start instead of a migration tool; add one when the schema changes.
  for (const stmt of SCHEMA.split(';')) await q(stmt)
  return q
}

// Cached on globalThis so dev hot-reload doesn't open a second PGlite on the same folder.
const g = globalThis as { __db?: Promise<Query> }

export async function sql<T = Row>(text: string, params?: unknown[]): Promise<T[]> {
  g.__db ??= connect()
  return (await (await g.__db)(text, params)) as T[]
}
