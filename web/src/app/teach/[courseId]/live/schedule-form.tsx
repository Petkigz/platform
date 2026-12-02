'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { checkLiveSchedule, liveEditOutcomeOf, type LiveEditRefusal } from '@/lib/live-edit';
import type { ScheduleWords } from '@/lib/teach-live-words';

async function send(payload: Record<string, unknown>) {
  try {
    const response = await fetch('/api/teach/live', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return liveEditOutcomeOf(response.status, await response.json().catch(() => null));
  } catch {
    return { ok: false as const, code: 'unsure' as const };
  }
}

/** The teacher chooses a wall-clock time in the zone they name, not the server's zone. */
export function ScheduleForm({
  courseId,
  defaultZone,
  words,
}: {
  courseId: string;
  defaultZone: string;
  words: ScheduleWords;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [minutes, setMinutes] = useState('60');
  const [zone, setZone] = useState(defaultZone);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LiveEditRefusal | null>(null);
  const [done, setDone] = useState(false);

  async function submit() {
    if (inFlight.current) return;
    setError(null);
    setDone(false);
    const payload = { action: 'schedule', courseId, title, date, time, minutes, zone, description };
    const checked = checkLiveSchedule(payload);
    if (!checked.ok) {
      setError(checked.code);
      return;
    }

    inFlight.current = true;
    setBusy(true);
    const result = await send(payload);
    inFlight.current = false;
    setBusy(false);
    if (!result.ok || result.note !== 'scheduled') {
      setError(result.ok ? 'unsure' : result.code);
      return;
    }

    setTitle('');
    setDate('');
    setTime('');
    setDescription('');
    setDone(true);
    router.refresh();
  }

  return (
    <div className="tliv-form" data-tliv-form="schedule">
      <div className="tliv-grid">
        <label htmlFor="tliv-title">{words.title}</label>
        <input
          id="tliv-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={140}
          autoComplete="off"
          dir="auto"
        />

        <div className="tliv-fields">
          <div>
            <label htmlFor="tliv-date">{words.date}</label>
            <input
              id="tliv-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="tliv-time">{words.starts}</label>
            <input
              id="tliv-time"
              type="time"
              step={60}
              value={time}
              onChange={(event) => setTime(event.target.value)}
              aria-describedby="tliv-clock-hint"
            />
          </div>
          <div>
            <label htmlFor="tliv-length">{words.length}</label>
            <input
              id="tliv-length"
              className="tliv-number"
              type="text"
              inputMode="numeric"
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
              aria-describedby="tliv-clock-hint"
            />
          </div>
          <div>
            <label htmlFor="tliv-zone">{words.zone}</label>
            <input
              id="tliv-zone"
              className="tliv-zone"
              value={zone}
              onChange={(event) => setZone(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              maxLength={100}
              dir="ltr"
              aria-describedby="tliv-clock-hint"
            />
          </div>
        </div>
        <p className="muted tliv-hint" id="tliv-clock-hint">{words.clock}</p>

        <label htmlFor="tliv-description">{words.description}</label>
        <textarea
          id="tliv-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={2000}
          rows={3}
          dir="auto"
        />
      </div>

      <p className="muted tliv-note">{words.roomNote}</p>
      {error && <p className="notice error" role="alert" data-tliv-refusal="schedule">{words.refusals[error]}</p>}
      {done && <p className="notice" role="status" data-tliv-done="schedule">{words.done}</p>}
      <button
        type="button"
        className="btn"
        onClick={submit}
        disabled={busy || !title.trim() || !date || !time}
        data-tliv-act="schedule"
      >
        {busy ? words.busy : words.submit}
      </button>
    </div>
  );
}
