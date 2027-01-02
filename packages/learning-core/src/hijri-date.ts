/**
 * The runtime's Umm al-Qura civil calendar, never a sighting announcement.
 *
 * Ask for the calendar as an option, not a `-u-ca-` locale tag: if the
 * runtime falls back from an unknown language, the calendar option survives.
 * Refuse any result whose resolved calendar is not the one requested.
 */
export function calculatedHijriDate(date: Date, locale = 'en'): { hijri: string; civil: string } | null {
  if (!Number.isFinite(date.getTime())) return null;
  const build = (tag: string): { hijri: string; civil: string } | null => {
    const hijri = new Intl.DateTimeFormat(tag, {
      calendar: 'islamic-umalqura',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (hijri.resolvedOptions().calendar !== 'islamic-umalqura') return null;
    const civil = new Intl.DateTimeFormat(tag, {
      calendar: 'gregory',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (civil.resolvedOptions().calendar !== 'gregory') return null;

    // If this language has no month names in the runtime data, prefer a
    // readable English month name to an unfamiliar numeric month.
    const numericMonth = hijri.formatToParts(date).some((part) =>
      part.type === 'month' && /^\p{Nd}+$/u.test(part.value));
    if (numericMonth && tag !== 'en') {
      const english = build('en');
      return english && { hijri: english.hijri, civil: civil.format(date) };
    }
    return { hijri: hijri.format(date), civil: civil.format(date) };
  };

  try {
    return build(locale);
  } catch {
    try {
      return build('en');
    } catch {
      return null;
    }
  }
}
