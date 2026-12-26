-- D4's renewal policy is now decided, but automatic renewal is not implemented.
-- The existing payment adapters collect payer-approved one-off prompts only;
-- none exposes a recurring mandate. No reliable renewal worker is established.
-- Keep checkout code-gated and preserve any pre-existing switch value for an
-- operator to review rather than silently changing an enabled deployment.
set app.bypassing_code_flag = 'on';
update public.platform_settings
   set gate_type = 'code',
       preconditions = 'Owner policy is set: use only an explicit, consented provider mandate; retain a phone only after opt-in for renewal prompts, no payment credential/token, and provide opt-out/deletion; attempt at period end, retry at +24h, +72h and +120h, suspend at +168h if unpaid; no proration; apply upgrades at the paid-period boundary, including annual-to-monthly at annual term end; preserve the purchased plan version/price and keep records on suspension. The local timetable helper is not a worker and creates no orders or charges. No registered provider adapter supports recurring mandates and no reliable renewal worker is established. Keep this code-gated until mandate enrollment/consent, worker, provider credentials and access behavior are implemented, tested and reviewed. Preserve an existing enabled value; an operator must review and switch it off if already enabled.'
 where key = 'commerce.subscriptions';
reset app.bypassing_code_flag;
