import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const ROLES_PAGE = readFileSync(new URL('../app/admin/roles/page.tsx', import.meta.url), 'utf8');
const GRANT_FORM = readFileSync(new URL('../app/admin/roles/role-grant-form.tsx', import.meta.url), 'utf8');

test('the roles page searches the account directory so first-time role holders can be appointed', () => {
  assert.match(ROLES_PAGE, /supabase\.rpc\('staff_directory'/u);
  assert.match(ROLES_PAGE, /p_kind:\s*'accounts'/u);
  assert.match(ROLES_PAGE, /p_search:\s*query\s*\|\|\s*null/u);
  assert.match(ROLES_PAGE, /account\.status === 'active'/u);
  assert.match(ROLES_PAGE, /RoleGrantForm/u);
  assert.match(ROLES_PAGE, /accounts=\{activeAccounts\}/u);
  assert.match(ROLES_PAGE, /directorySummary\(directory, 'account'\)/u);
});

test('manual instructor grants are limited in the role choices to platform or governance admins', () => {
  assert.match(ROLES_PAGE, /p_role_code:\s*'governance_admin'/u);
  assert.match(ROLES_PAGE, /const canAppointInstructor = canAppointPrivileged \|\| governanceAdmin === true/u);
  assert.match(ROLES_PAGE, /role\.code !== 'instructor' \|\| canAppointInstructor/u);
  // An ordinary staff member may still revoke an instructor role already held.
  assert.match(ROLES_PAGE, /held\.includes\('instructor'\)/u);
  // The separate teaching-application workflow remains explicitly present.
  assert.match(ROLES_PAGE, /teaching applications still use\s+their existing owner\/governance decision flow/u);
});

test('the first-role form submits through the audited role API with a required reason for privileged roles', () => {
  assert.match(GRANT_FORM, /action:\s*'assign'/u);
  assert.match(GRANT_FORM, /userId,/u);
  assert.match(GRANT_FORM, /roleCode,/u);
  assert.match(GRANT_FORM, /reason:\s*reason\.trim\(\)\s*\|\|\s*undefined/u);
  assert.match(GRANT_FORM, /fetch\('\/api\/admin\/roles'/u);
  assert.match(GRANT_FORM, /const needsReason = Boolean\(role\?\.is_privileged\)/u);
  assert.match(GRANT_FORM, /candidate\.roles\.length > 0/u);
  assert.match(GRANT_FORM, /no role yet/u);
  assert.match(GRANT_FORM, /alreadyHeld/u);
  assert.match(GRANT_FORM, /selfPrivilegedGrant/u);
  assert.doesNotMatch(GRANT_FORM, /from\(['"]user_role_assignments['"]\)\.insert/u);
});
