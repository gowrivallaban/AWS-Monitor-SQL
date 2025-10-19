import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var pgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set');
    }
    global.pgPool = new Pool({
      connectionString,
      ssl: /sslmode=require/.test(connectionString) ? { rejectUnauthorized: false } : undefined,
    });
  }
  return global.pgPool!;
}

export async function querySql(sql: string, values?: any[]) {
  const pool = getPool();
  const client = await pool.connect();
  try {
    const res = await client.query(sql, values);
    return res;
  } finally {
    client.release();
  }
}
