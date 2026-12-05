-- The launch notification boundary is the in-app centre plus outbound email.
-- This switch controls only outbound email; SMS and push are not in launch scope.
-- Keep its existing value untouched so this metadata correction cannot enable it.
update public.platform_settings
   set description = 'Outbound email delivery only; the in-app notification centre is separate. SMS and push are out of launch scope.',
       preconditions = 'Before switching on: verify the Resend provider key, sender address and sending-domain DNS; set and protect CRON_SECRET and the staff worker credentials; configure the scheduler; then complete an end-to-end email delivery check. In-app notifications remain separate. SMS and push are not part of this launch.',
       updated_at = now()
 where key = 'delivery.notifications';
