/**
 * A small rotating ayah selection for the sign-in and account-creation pages.
 *
 * The Arabic text, Sahih International excerpts and references below were
 * checked against the cited Quran.com verse pages on 2026-10-15. The daily
 * rotation uses the UTC calendar date so it stays stable across server render
 * and hydration. The translation is identified beside the quotation.
 */
export const DAILY_AYAHS = [
  {
    arabic: 'فَتَعَـٰلَى ٱللَّهُ ٱلْمَلِكُ ٱلْحَقُّ ۗ وَلَا تَعْجَلْ بِٱلْقُرْءَانِ مِن قَبْلِ أَن يُقْضَىٰٓ إِلَيْكَ وَحْيُهُۥ ۖ وَقُل رَّبِّ زِدْنِى عِلْمًۭا',
    translation:
      'So high [above all] is Allah, the Sovereign, the Truth. And, [O Muhammad], do not hasten with [recitation of] the Qur’an before its revelation is completed to you, and say, “My Lord, increase me in knowledge.”',
    reference: '20:114',
    sourceUrl: 'https://legacy.quran.com/20/114',
  },
  {
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: 'For indeed, with hardship [will be] ease.',
    reference: '94:5',
    sourceUrl: 'https://legacy.quran.com/94/5',
  },
  {
    arabic: 'قُلْ يَـٰعِبَادِىَ ٱلَّذِينَ أَسْرَفُوا۟ عَلَىٰٓ أَنفُسِهِمْ لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ ۚ إِنَّ ٱللَّهَ يَغْفِرُ ٱلذُّنُوبَ جَمِيعًا ۚ إِنَّهُۥ هُوَ ٱلْغَفُورُ ٱلرَّحِيمُ',
    translation:
      'Say, “O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins. Indeed, it is He who is the Forgiving, the Merciful.”',
    reference: '39:53',
    sourceUrl: 'https://legacy.quran.com/39/53',
  },
] as const;

export type DailyAyah = (typeof DAILY_AYAHS)[number];

/** Selects the same ayah on every render during a UTC day, including hydration. */
export function ayahForDate(date: Date): DailyAyah {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000);
  const index = ((day % DAILY_AYAHS.length) + DAILY_AYAHS.length) % DAILY_AYAHS.length;
  return DAILY_AYAHS[index]!;
}
