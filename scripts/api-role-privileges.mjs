#!/usr/bin/env node
// What `anon` and `authenticated` may do in `public`, as a list of lines that
// can be compared between two databases.
//
// Two users: scripts/platform-grants-check.mjs compares a database built with
// the hosted platform's default privileges against one built without, and
// scripts/hosted-migration-advance.mjs compares the hosted test project against
// the database the suites run on.
//
// Run directly to write the reference list for the complete local chain:
//   node scripts/api-role-privileges.mjs --write <file.json>
// It builds the schema in PGlite from supabase/tests/harness.sql and every
// migration. That is the database the tests have always used, so the list is
// "what was tested", not "what is right".

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = join(root, 'supabase', 'migrations');

// MAINTAIN exists from PostgreSQL 17; naming it to an older server is an error.
const TABLE_PRIVILEGES = `array['select','insert','update','delete','truncate','references','trigger']
         || case when current_setting('server_version_num')::integer >= 170000 then array['maintain'] else array[]::text[] end`;

export const PRIVILEGES = `
with partition_children as (
  select c.oid, p.relname as parent_name
    from pg_inherits i
    join pg_class c on c.oid = i.inhrelid
    join pg_class p on p.oid = i.inhparent
    join pg_namespace cn on cn.oid = c.relnamespace
    join pg_namespace pn on pn.oid = p.relnamespace
   where cn.nspname = 'public' and pn.nspname = 'public'
     and p.relkind = 'p' and p.relname = 'analytics_events'
)
select 'function|' || r.rolname || '|' || p.oid::regprocedure::text as line
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace,
       (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r
 where n.nspname = 'public' and has_function_privilege(r.rolname, p.oid, 'execute')
union all
select 'table|' || r.rolname || '|' || c.relname || '|' || priv
  from pg_class c join pg_namespace n on n.oid = c.relnamespace,
       (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r,
       unnest(${TABLE_PRIVILEGES}) priv
 where n.nspname = 'public' and c.relkind in ('r','p','v','m')
   and not exists (select 1 from partition_children pc where pc.oid = c.oid)
   and has_table_privilege(r.rolname, c.oid, priv)
union all
select 'column|' || r.rolname || '|' || c.relname || '.' || a.attname || '|' || priv
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
       join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped,
       (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r,
       unnest(array['select','insert','update','references']) priv
 where n.nspname = 'public' and c.relkind in ('r','p','v','m')
   and not exists (select 1 from partition_children pc where pc.oid = c.oid)
   and has_column_privilege(r.rolname, c.oid, a.attnum, priv)
   and not has_table_privilege(r.rolname, c.oid, priv)
union all
-- Month-specific analytics_events partition names are not stable across
-- databases. Compare every child's full table and column grant state by parent,
-- preserving any distinct privilege profile without depending on its month.
select distinct 'partition|' || pc.parent_name || '|' || r.rolname
       || '|table=' || coalesce((
            select string_agg(x.privilege, ',' order by x.privilege)
              from unnest(${TABLE_PRIVILEGES}) as x(privilege)
             where has_table_privilege(r.rolname, pc.oid, x.privilege)
          ), '')
       || '|column=' || coalesce((
            select string_agg(a.attname || ':' || x.privilege, ',' order by a.attname, x.privilege)
              from pg_attribute a
              cross join unnest(array['select','insert','update','references']) as x(privilege)
             where a.attrelid = pc.oid and a.attnum > 0 and not a.attisdropped
               and has_column_privilege(r.rolname, pc.oid, a.attnum, x.privilege)
               and not has_table_privilege(r.rolname, pc.oid, x.privilege)
          ), '') as line
  from partition_children pc,
       (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r
union all
select 'sequence|' || r.rolname || '|' || c.relname || '|' || priv
  from pg_class c join pg_namespace n on n.oid = c.relnamespace,
       (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r,
       unnest(array['usage','select','update']) priv
 where n.nspname = 'public' and c.relkind = 'S'
   and has_sequence_privilege(r.rolname, c.oid, priv)
order by 1`;

// What the migrating role's next table, sequence or function in `public` will
// be given. Only the role running the query: a hosted project also keeps
// defaults for `supabase_admin`, which no migration here runs as.
export const DEFAULTS = `
select 'default|' || d.defaclobjtype::text || '|' || pg_get_userbyid(a.grantee)::text || '|' || lower(a.privilege_type) as line
  from pg_default_acl d, aclexplode(d.defaclacl) a
 where d.defaclnamespace = 'public'::regnamespace
   and d.defaclrole = (select oid from pg_roles where rolname = current_user)
   and pg_get_userbyid(a.grantee)::text in ('anon', 'authenticated')
order by 1`;

// Functions, logical relations and columns remain name-exact. The monthly
// `analytics_events` child names and dates vary, so keep its parent/key, verify
// monthly-UTC bounds and name alignment, and compare root/child RLS-policy
// profiles without the month. Child grants are fingerprinted by parent in
// PRIVILEGES; other partition families remain name-exact.
export const INVENTORY = `
with partition_relations as (
  select c.oid as relation_oid,
         c.relname as parent_name,
         'root'::text as partition_level,
         c.relkind,
         c.relrowsecurity,
         c.relforcerowsecurity,
         'not-applicable'::text as bound_profile,
         'not-applicable'::text as bound_name_matches
    from pg_class c
    join pg_partitioned_table pt on pt.partrelid = c.oid
   where c.relnamespace = 'public'::regnamespace and c.relname = 'analytics_events'
  union all
  select c.oid as relation_oid,
         p.relname as parent_name,
         'child'::text as partition_level,
         c.relkind,
         c.relrowsecurity,
         c.relforcerowsecurity,
         case
           when pt.partstrat = 'r' and pg_get_partkeydef(p.oid) = 'RANGE (occurred_at)' then
             case
               when b.bounds is null then 'other'
               when b.bounds[1]::timestamptz = date_trunc('month', b.bounds[1]::timestamptz at time zone 'UTC') at time zone 'UTC'
                and b.bounds[2]::timestamptz = (b.bounds[1]::timestamptz at time zone 'UTC' + interval '1 month') at time zone 'UTC'
                 then 'monthly-utc'
               else 'other'
             end
           else 'other'
         end as bound_profile,
         case
           when pt.partstrat = 'r' and pg_get_partkeydef(p.oid) = 'RANGE (occurred_at)' then
             case
               when b.bounds is null then 'false'
               when c.relname = 'analytics_events_' || to_char(b.bounds[1]::timestamptz at time zone 'UTC', 'YYYY_MM') then 'true'
               else 'false'
             end
           else 'false'
         end as bound_name_matches
    from pg_inherits i
    join pg_class c on c.oid = i.inhrelid
    join pg_class p on p.oid = i.inhparent
    join pg_partitioned_table pt on pt.partrelid = p.oid
    join pg_namespace cn on cn.oid = c.relnamespace
    join pg_namespace pn on pn.oid = p.relnamespace
    left join lateral (
      select regexp_match(
               pg_get_expr(c.relpartbound, c.oid),
               $$^FOR VALUES FROM [(]'([^']+)'[)] TO [(]'([^']+)'[)]$$
             ) as bounds
    ) b on true
   where cn.nspname = 'public' and pn.nspname = 'public'
     and p.relkind = 'p' and p.relname = 'analytics_events'
), partition_security as (
  select pr.*,
         coalesce((
           select md5(string_agg(
                    pol.polname || '|' || pol.polcmd::text || '|' || pol.polpermissive::text
                    || '|' || coalesce((
                         select string_agg(r.rolname, ',' order by r.rolname)
                           from pg_roles r where r.oid = any (pol.polroles)
                       ), 'public')
                    || '|' || coalesce(md5(pg_get_expr(pol.polqual, pol.polrelid)), 'absent')
                    || '|' || coalesce(md5(pg_get_expr(pol.polwithcheck, pol.polrelid)), 'absent'),
                    E'\\n' order by pol.polname)
                  )
             from pg_policy pol where pol.polrelid = pr.relation_oid
         ), 'none') as policy_signature
    from partition_relations pr
), partition_children as (
  select relation_oid as child_oid
    from partition_security where partition_level = 'child'
)
select 'function|' || p.oid::regprocedure::text as line
  from pg_proc p where p.pronamespace = 'public'::regnamespace
union all
select 'relation|' || c.relkind::text || '|' || c.relname
  from pg_class c
 where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m','S')
   and not exists (select 1 from partition_children pc where pc.child_oid = c.oid)
union all
select 'column|' || c.relname || '.' || a.attname
  from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
 where c.relnamespace = 'public'::regnamespace and c.relkind in ('r','p','v','m')
   and not exists (select 1 from partition_children pc where pc.child_oid = c.oid)
union all
select 'partitioned|' || c.relname || '|strategy=' || pt.partstrat::text
       || '|key=' || pg_get_partkeydef(c.oid)
  from pg_class c join pg_partitioned_table pt on pt.partrelid = c.oid
 where c.relnamespace = 'public'::regnamespace
union all
select distinct 'partition-security|' || parent_name
       || '|' || partition_level
       || '|kind=' || relkind::text
       || '|rls=' || relrowsecurity::text
       || '|forced=' || relforcerowsecurity::text
       || '|bound=' || bound_profile
       || '|name-matches=' || bound_name_matches
       || '|policies=' || policy_signature
  from partition_security
order by 1`;

export function localMigrations() {
  return readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
}

// Lines held by one side and not the other. Order and duplicates do not matter.
export function difference(expected, actual) {
  const inExpected = new Set(expected); const inActual = new Set(actual);
  return {
    missing: [...inExpected].filter((l) => !inActual.has(l)).sort(),
    extra: [...inActual].filter((l) => !inExpected.has(l)).sort(),
  };
}

// The tested database, built as far as `count` migrations (all of them when
// omitted). Returns the three lists.
export async function reference(count) {
  const { PGlite } = await import('@electric-sql/pglite');
  const db = new PGlite();
  await db.exec(readFileSync(join(root, 'supabase', 'tests', 'harness.sql'), 'utf8'));
  const files = localMigrations().slice(0, count ?? undefined);
  for (const f of files) await db.exec(readFileSync(join(migrationsDir, f), 'utf8'));
  const lines = async (sql) => (await db.query(sql)).rows.map((r) => r.line);
  const out = { migrations: files.length, last: files.at(-1), privileges: await lines(PRIVILEGES), defaults: await lines(DEFAULTS), inventory: await lines(INVENTORY) };
  await db.close();
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const at = process.argv.indexOf('--write');
  const file = at > 0 ? process.argv[at + 1] : null;
  if (!file) { console.error('Usage: node scripts/api-role-privileges.mjs --write <file.json>'); process.exit(1); }
  const started = Date.now();
  const built = await reference();
  writeFileSync(file, JSON.stringify(built));
  console.log(`Tested database: ${built.migrations} migrations through ${built.last}; ${built.privileges.length} privileges for anon and authenticated, ${built.defaults.length} defaults for new objects, ${built.inventory.length} named things in public. ${Math.round((Date.now() - started) / 1000)} s.`);
}
