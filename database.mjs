import pg from 'pg';
import { defaultHours } from './catalog.mjs';
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:2,connectionTimeoutMillis:10000,idleTimeoutMillis:10000});
pool.on('error',()=>console.error('Conexão ociosa encerrada.'));
export const query=(sql,values)=>pool.query(sql,values);
export async function transaction(fn,lock=914221) {
  const client=await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)',[lock]);
    const result=await fn(client);
    await client.query('COMMIT');
    return result;
  } catch(err) {
    await client.query('ROLLBACK').catch(()=>{});
    throw err;
  } finally { client.release(); }
}
let initialized;
export function initialize() {
  if(!initialized) initialized=transaction(async c=>{
    await c.query(`
      CREATE TABLE IF NOT EXISTS studio_appointments (
        id text PRIMARY KEY, service text NOT NULL, date text NOT NULL, time text NOT NULL,
        duration integer NOT NULL, price integer NOT NULL, name text NOT NULL, phone text NOT NULL,
        notes text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'confirmado', created text NOT NULL
      );
      CREATE INDEX IF NOT EXISTS studio_appointments_date ON studio_appointments(date);
      ALTER TABLE studio_appointments ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false;
      CREATE TABLE IF NOT EXISTS studio_settings (key text PRIMARY KEY, value jsonb NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_sessions (token text PRIMARY KEY, expires timestamptz NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_attempts (id text PRIMARY KEY, count integer NOT NULL, expires timestamptz NOT NULL);
      CREATE TABLE IF NOT EXISTS studio_feedback (
        appointment_id text PRIMARY KEY REFERENCES studio_appointments(id),
        rating integer NOT NULL CHECK (rating BETWEEN 0 AND 5),
        recommends boolean NOT NULL, created timestamptz NOT NULL DEFAULT now()
      );
    `);
    await c.query('INSERT INTO studio_settings(key,value) VALUES ($1,$2) ON CONFLICT DO NOTHING',['hours',JSON.stringify(defaultHours)]);
  },914220).catch(err=>{initialized=undefined;throw err;});
  return initialized;
}
export async function hours(client={query}) {
  return (await client.query('SELECT value FROM studio_settings WHERE key=$1',['hours'])).rows[0].value;
}
