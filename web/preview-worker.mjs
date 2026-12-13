// Branch-preview entrypoint. The password gate runs before both SSR and static assets.
import app from './.open-next/worker.js';
import { guardedPreview } from '../scripts/cloudflare-probe-lock/preview-gate.mjs';

export {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from './.open-next/worker.js';

export default guardedPreview(app);
