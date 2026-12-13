export const VISIT_RETENTION_DAYS = 90;

const PURGE_INTERVAL_MS = 24 * 60 * 60 * 1000;

// Per isolate: the purge rides on analytics writes, so it must not run on every one.
let lastPurgeAtMs: number | null = null;

export const resetVisitRetentionState = (): void => {
  lastPurgeAtMs = null;
};

/**
 * Deletes visit records older than the retention window, at most once a day
 * per isolate. Page views, web vitals and interactions go with their session
 * through ON DELETE CASCADE. A session that arrived through an application
 * link is measured from the day the link was opened, not from its first visit.
 */
export const purgeExpiredVisitRecords = async (
  db: D1Database,
  nowMs: number = Date.now(),
): Promise<void> => {
  if (lastPurgeAtMs !== null && nowMs - lastPurgeAtMs < PURGE_INTERVAL_MS) {
    return;
  }

  const previousPurgeAtMs = lastPurgeAtMs;
  lastPurgeAtMs = nowMs;

  const retentionWindow = `-${VISIT_RETENTION_DAYS} days`;

  try {
    await db
      .prepare(
        `DELETE FROM user_sessions
         WHERE created_at < datetime('now', ?)
           AND id NOT IN (
             SELECT session_id FROM application_link_visits
             WHERE created_at >= datetime('now', ?)
           )`,
      )
      .bind(retentionWindow, retentionWindow)
      .run();
  } catch (error) {
    // Let the next write retry instead of waiting a day.
    lastPurgeAtMs = previousPurgeAtMs;
    throw error;
  }
};
