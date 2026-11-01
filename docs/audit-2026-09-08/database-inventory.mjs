import pg from 'pg';
import {writeFile} from 'node:fs/promises';
const url=new URL(process.env.TEST_DATABASE_ADMIN_URL);
const target=new URL(process.env.TEST_DATABASE_URL);
if(!['localhost','127.0.0.1','[::1]'].includes(target.hostname)||!target.pathname.endsWith('_test'))throw new Error('Only local test database allowed');
url.pathname=target.pathname;
const client=new pg.Client({connectionString:url.toString()});
await client.connect();
try{
 await client.query('BEGIN READ ONLY');
 const queries={
  server:'SHOW server_version',
  tables:"SELECT table_name FROM information_schema.tables WHERE table_schema='app' AND table_type='BASE TABLE' ORDER BY table_name",
  columns:"SELECT table_name,column_name,data_type,is_nullable,column_default FROM information_schema.columns WHERE table_schema='app' ORDER BY table_name,ordinal_position",
  constraints:"SELECT rel.relname AS table_name,con.conname,con.contype,pg_get_constraintdef(con.oid) definition FROM pg_constraint con JOIN pg_class rel ON rel.oid=con.conrelid JOIN pg_namespace ns ON ns.oid=rel.relnamespace WHERE ns.nspname='app' ORDER BY rel.relname,con.conname",
  indexes:"SELECT tablename,indexname,indexdef FROM pg_indexes WHERE schemaname='app' ORDER BY tablename,indexname",
  migrations:'SELECT version,name FROM app.schema_migrations ORDER BY version',
  permissions:"SELECT table_name,privilege_type FROM information_schema.role_table_grants WHERE grantee='brinco_app' AND table_schema='app' ORDER BY table_name,privilege_type"
 };
 const result={};for(const [name,sql]of Object.entries(queries))result[name]=(await client.query(sql)).rows;
 await client.query('ROLLBACK');
 await writeFile('docs/audit-2026-09-08/database-inventory.json',JSON.stringify(result,null,2));
 console.log(JSON.stringify({server:result.server,tables:result.tables.length,migrations:result.migrations.length,constraints:result.constraints.length,indexes:result.indexes.length,columns:result.columns.length}));
}finally{await client.end();}
