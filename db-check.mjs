if(!process.env.DATABASE_URL) {
  console.error('Configure DATABASE_URL para verificar o PostgreSQL.');
  process.exit(1);
}
const {default:pg}=await import('pg');
const client=new pg.Client({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000});
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('CREATE TEMP TABLE studio_check (id integer PRIMARY KEY) ON COMMIT DROP');
  await client.query('INSERT INTO studio_check (id) VALUES (1)');
  const result=await client.query('SELECT id FROM studio_check WHERE id=1');
  if(result.rowCount!==1) throw new Error('Leitura não confirmada');
  await client.query('ROLLBACK');
  console.log('Conexão, escrita e leitura PostgreSQL verificadas.');
} catch {
  await client.query('ROLLBACK').catch(()=>{});
  console.error('Não foi possível validar o banco. Confira a conexão e as permissões.');
  process.exitCode=1;
} finally {
  await client.end().catch(()=>{});
}
