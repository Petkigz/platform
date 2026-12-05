import type { DownloadsWords } from './downloads-list';

/** The subset of catalogue strings shipped in the standalone, offline view. */
export const OFFLINE_SHELL_MESSAGE_KEYS = {
  storageRefused: 'downloads.storageRefused',
  looking: 'downloads.looking',
  empty: 'downloads.empty',
  count: 'downloads.count',
  space: 'downloads.space',
  closePlayer: 'downloads.closePlayer',
  badgeLapsed: 'downloads.badgeLapsed',
  badgeSaved: 'downloads.badgeSaved',
  lapsed: 'downloads.lapsed',
  daysLeft: 'downloads.daysLeft',
  play: 'downloads.play',
  opening: 'downloads.opening',
  remove: 'downloads.remove',
  removing: 'downloads.removing',
  removeLocal: 'downloads.removeLocal',
  gone: 'downloads.gone',
  openFailed: 'downloads.openFailed',
  needConnection: 'downloads.needConnection',
  notAllowed: 'downloads.notAllowed',
  removedCopy: 'downloads.removedCopy',
  signIn: 'downloads.signIn',
  removeUnconfirmed: 'downloads.removeUnconfirmed',
  removeLocalFailed: 'downloads.removeLocalFailed',
  confirmLocal: 'downloads.confirmLocal',
  localRemoved: 'downloads.localRemoved',
  localFailed: 'downloads.localFailed',
  title: 'downloads.title',
} as const satisfies Record<keyof DownloadsWords | 'title', `downloads.${string}`>;

export const OFFLINE_NOTICE =
  'Offline copies use the saved expiry. This device cannot learn about access changes until it reconnects; offline behavior still needs device verification.';

export type OfflineShellMessageName = keyof typeof OFFLINE_SHELL_MESSAGE_KEYS;

export const OFFLINE_SHELL_WORD_KEYS = Object.keys(OFFLINE_SHELL_MESSAGE_KEYS).filter(
  (name) => name !== 'title',
) as (keyof DownloadsWords)[];
