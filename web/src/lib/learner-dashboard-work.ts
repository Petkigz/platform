/** Rows for the signed-in learner; household rows remain visible elsewhere on `/learn`. */
export function ownLearnerDashboardRows<Row extends { learner_profile_id: string }>(
  rows: readonly Row[],
  myProfileId: string | null,
): Row[] {
  return myProfileId ? rows.filter((row) => row.learner_profile_id === myProfileId) : [];
}

/** Request-local dashboard work. Call only after authentication and the flag
 * and profile reads; these functions must use the visitor's scoped client. */
export async function loadLearnerDashboardExtras<Row, Summary, Live, Engagement, Lead>(options: {
  rows: readonly Row[];
  /** The warm-course card belongs to the signed-in learner, not their household. */
  leadRows?: readonly Row[];
  myProfileId: string | null;
  liveOn: boolean;
  streaksOn: boolean;
  progressOn: boolean;
  summary: (row: Row) => Promise<Summary>;
  summaryFallback: () => Summary;
  live: () => Promise<Live[]>;
  engagement: (profileId: string) => Promise<Engagement | null>;
  lead: (rows: readonly Row[]) => Promise<Lead | null>;
}): Promise<{ summaries: Summary[]; liveSessions: Live[]; engagement: Engagement | null; lead: Lead | null }> {
  const leadRows = options.leadRows ?? options.rows;
  const [summaries, liveSessions, engagement, lead] = await Promise.all([
    Promise.all(options.rows.map((row) => options.summary(row).catch(options.summaryFallback))),
    options.liveOn ? options.live() : Promise.resolve([]),
    options.streaksOn && options.myProfileId ? options.engagement(options.myProfileId) : Promise.resolve(null),
    options.progressOn && leadRows.length > 0 ? options.lead(leadRows) : Promise.resolve(null),
  ]);
  return { summaries, liveSessions, engagement, lead };
}
