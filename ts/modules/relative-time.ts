export type DateInput = string | number | Date;

export interface RelativeTimeEvent {
  date?: DateInput | null;
}

export interface RelativeTimeData {
  generated_at?: DateInput | null;
  events?: readonly (RelativeTimeEvent | null | undefined)[];
}

export type Translate = (key: string) => string;

function timestampOf(value: DateInput | null | undefined): number {
  if (value == null) return 0;
  const timestamp = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Formats the age of a dataset using the same thresholds and labels as the
 * legacy browser utility. This module is compiled independently first; the
 * classic-script runtime remains the production entry point during migration.
 */
export function formatLastUpdateText(
  data: RelativeTimeData | null | undefined,
  now?: number,
  translate?: Translate
): string {
  const safeData: RelativeTimeData = data && typeof data === 'object' ? data : {};
  const events = Array.isArray(safeData.events) ? safeData.events : [];
  let maxDate = timestampOf(safeData.generated_at);

  if (!maxDate) {
    for (const event of events) {
      if (!event?.date) continue;
      const timestamp = timestampOf(event.date);
      if (timestamp > maxDate) maxDate = timestamp;
    }
  }

  if (!maxDate) return '';

  const currentTime = typeof now === 'number' && Number.isFinite(now)
    ? now
    : Date.now();
  const t: Translate = typeof translate === 'function'
    ? translate
    : key => key;
  const diffMinutes = Math.floor((currentTime - maxDate) / 60_000);

  if (diffMinutes < 1) return t('updatedJustNow');
  if (diffMinutes < 60) return diffMinutes + ' ' + t('updatedMinutes');

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return diffHours + ' ' + t('updatedHours');

  const diffDays = Math.floor(diffHours / 24);
  return diffDays + ' ' + t('updatedDays');
}
