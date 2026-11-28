export interface EventSourceRecord {
  channel?: unknown;
  publisher?: unknown;
  source_type?: unknown;
  url?: unknown;
  date?: unknown;
  [key: string]: unknown;
}

export interface EventLike {
  source_type?: unknown;
  sources?: unknown;
  channel?: unknown;
  url?: unknown;
  date?: unknown;
}

function asRecord(value: unknown): EventSourceRecord | null {
  return value !== null && typeof value === 'object'
    ? value as EventSourceRecord
    : null;
}

function eventValue(event: EventLike | null | undefined, key: keyof EventLike): unknown {
  return event ? event[key] : undefined;
}

export function getEventSourceLabel(event: EventLike | null | undefined): string {
  if (event && event.source_type === 'rss') {
    const publishers = Array.isArray(event.sources)
      ? event.sources.map((source: unknown) => asRecord(source)?.publisher).filter(Boolean)
      : [];
    return publishers.length ? publishers.join(', ') : String(event.channel || 'RSS');
  }
  return String(event && event.channel || 'не указан')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean)
    .map(name => '@' + name)
    .join(', ') || 'не указан';
}

export function formatProvenanceDate(value: unknown): string {
  if (!value) return '';
  const date = new Date(value as string | number | Date);
  return Number.isFinite(date.getTime()) ? date.toLocaleString('ru-RU') : '';
}

export function getEventSourceRecords(event: EventLike | null | undefined): EventSourceRecord[] {
  const rawSources = eventValue(event, 'sources');
  const records = Array.isArray(rawSources)
    ? rawSources.filter(Boolean) as EventSourceRecord[]
    : [];

  if (records.length) return records;

  const channels = String(eventValue(event, 'channel') || '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean);

  const sourceType = eventValue(event, 'source_type') || 'telegram';
  const date = eventValue(event, 'date') || null;
  const url = eventValue(event, 'url') || null;

  const fallback: EventSourceRecord[] = channels.map(channel => ({
    channel,
    source_type: sourceType,
    url: channels.length === 1 ? url : null,
    date
  }));

  if (!fallback.length && event && event.url) {
    fallback.push({
      channel: event.channel || 'Источник',
      url: event.url,
      date: event.date || null
    });
  }

  return fallback;
}
