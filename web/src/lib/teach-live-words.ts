import type { MessageKey } from './i18n/messages/en.ts';
import {
  LIVE_EDIT_REFUSALS,
  LIVE_EDIT_REFUSAL_KEY,
  type LiveEditRefusal,
} from './live-edit.ts';

export type TranslateLive = (key: MessageKey, vars?: Record<string, string | number>) => string;
export type LiveRefusals = Record<LiveEditRefusal, string>;

export type ScheduleWords = {
  title: string;
  date: string;
  starts: string;
  length: string;
  zone: string;
  description: string;
  clock: string;
  roomNote: string;
  submit: string;
  busy: string;
  done: string;
  refusals: LiveRefusals;
};

export type CancelWords = {
  trigger: string;
  warning: string;
  checking: string;
  unread: string;
  stats: string;
  limit: string;
  reason: string;
  confirm: string;
  busy: string;
  cannot: string;
  receipt: string;
  limitReceipt: string;
  keep: string;
  refusals: LiveRefusals;
};

export type RecordingWords = {
  unread: string;
  available: string;
  add: string;
  replace: string;
  remove: string;
  where: string;
  help: string;
  announce: string;
  attach: string;
  saving: string;
  removeWarning: string;
  removeReason: string;
  removeIt: string;
  removing: string;
  removed: string;
  attached: string;
  replaced: string;
  quiet: string;
  receipt: string;
  limit: string;
  cancel: string;
  keep: string;
  refusals: LiveRefusals;
};

export type TeachLiveWords = {
  eyebrow: string;
  heading: string;
  lede: string;
  unread: string;
  recordingsUnread: string;
  settingsUnread: string;
  setupNote: string;
  zoneUnread: string;
  scheduleHeading: string;
  upcoming: string;
  noneUpcoming: string;
  past: string;
  status: Record<'scheduled' | 'live' | 'ended' | 'cancelled', string>;
  roster: string;
  back: string;
  cancelled: string;
  cancelReceipt: string;
  cancelLimit: string;
  schedule: ScheduleWords;
  cancel: CancelWords;
  recording: RecordingWords;
};

/** All page and form copy, drawn once from the language the page is written in. */
export function teachLiveWords(
  t: TranslateLive,
  number: (value: number) => string,
): TeachLiveWords {
  const refusals = Object.fromEntries(LIVE_EDIT_REFUSALS.map((code) => {
    const vars: Record<string, string | number> = {};
    if (code === 'title') vars.max = number(140);
    if (code === 'description') vars.max = number(2000);
    if (code === 'length') vars.max = number(720);
    if (code === 'reason') {
      vars.min = number(3);
      vars.max = number(2000);
    }
    if (code === 'url') {
      vars.scheme = 'https://';
      vars.max = number(2048);
    }
    return [code, t(LIVE_EDIT_REFUSAL_KEY[code], vars)];
  })) as LiveRefusals;

  const cancelReceipt = t('tliv.cancelReceipt');
  const cancelLimit = t('tliv.cancelLimit');
  return {
    eyebrow: t('tcrs.eyebrow'),
    heading: t('live.heading'),
    lede: t('tliv.lede'),
    unread: t('tliv.unread'),
    recordingsUnread: t('tliv.recordingsUnread'),
    settingsUnread: t('tliv.settingsUnread'),
    setupNote: t('tliv.setupNote'),
    zoneUnread: t('tliv.zoneUnread'),
    scheduleHeading: t('tliv.scheduleTitle'),
    upcoming: t('notify.soon'),
    noneUpcoming: t('tliv.noneUpcoming'),
    past: t('family.stFinished'),
    status: {
      scheduled: t('tliv.statusScheduled'),
      live: t('tliv.statusLive'),
      ended: t('tliv.statusEnded'),
      cancelled: t('tliv.statusCancelled'),
    },
    roster: t('live.whoCame'),
    back: t('live.backToCourse'),
    cancelled: t('tcls.nCancelled'),
    cancelReceipt,
    cancelLimit,
    schedule: {
      title: t('tcls.fName'),
      date: t('tliv.fDate'),
      starts: t('tliv.fTime'),
      length: t('tliv.fLength'),
      zone: t('tliv.fZone'),
      description: t('tliv.fDescription'),
      clock: t('tliv.clock'),
      roomNote: t('tliv.roomNote'),
      submit: t('tliv.scheduleButton'),
      busy: t('tliv.scheduling'),
      done: t('tliv.nScheduled'),
      refusals,
    },
    cancel: {
      trigger: t('tcls.cancel'),
      warning: t('tliv.cancelWarn'),
      checking: t('tliv.audienceLoading'),
      unread: t('tliv.audienceUnread'),
      stats: t('tliv.audienceStats'),
      limit: t('tliv.audienceLimit'),
      reason: t('tliv.cancelReason'),
      confirm: t('tcls.cancel'),
      busy: t('tliv.cancelling'),
      cannot: t('tliv.cannotCancel'),
      receipt: cancelReceipt,
      limitReceipt: cancelLimit,
      keep: t('tcls.keep'),
      refusals,
    },
    recording: {
      unread: t('tliv.recordingsUnread'),
      available: t('live.recTitle'),
      add: t('tliv.addRecording'),
      replace: t('tliv.replaceRecording'),
      remove: t('tliv.removeRecording'),
      where: t('tliv.recordingWhere'),
      help: t('tliv.recordingHelp', { scheme: 'https://' }),
      announce: t('tliv.recordingAnnounce'),
      attach: t('tliv.attachRecording'),
      saving: t('tcrs.saving'),
      removeWarning: t('tliv.removeWarning'),
      removeReason: t('tliv.removeReason'),
      removeIt: t('tliv.removeIt'),
      removing: t('downloads.removing'),
      removed: t('tliv.recordingRemoved'),
      attached: t('tliv.recordingAttached'),
      replaced: t('tliv.recordingReplaced'),
      quiet: t('tliv.recordingQuiet'),
      receipt: cancelReceipt,
      limit: cancelLimit,
      cancel: t('action.cancel'),
      keep: t('tcls.keep'),
      refusals,
    },
  };
}
