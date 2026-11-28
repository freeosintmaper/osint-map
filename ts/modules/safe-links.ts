export type LinkInput = string | number | boolean | null | undefined;

export function escapeHtml(value: unknown): string {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Allow HTTPS links only. Relative URLs are resolved against baseUrl. */
export function safeHttpUrl(value: LinkInput, baseUrl?: string): string {
  if (value == null || String(value).trim() === '') return '';
  try {
    const parsed = new URL(String(value).trim(), baseUrl || 'https://localhost/');
    return parsed.protocol === 'https:' ? parsed.href : '';
  } catch {
    return '';
  }
}

export function isDirectVideoFile(value: string): boolean {
  try {
    const parsed = new URL(value);
    return /\.(mp4|m4v|webm|ogv|ogg)$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

export function telegramEmbedUrl(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || !/^(t\.me|telegram\.me)$/i.test(parsed.hostname)) return '';
    const match = parsed.pathname.match(/^\/(?:s\/)?([A-Za-z0-9_]{3,})\/(\d+)\/?$/);
    if (!match) return '';
    return 'https://t.me/' + match[1] + '/' + match[2] + '?embed=1';
  } catch {
    return '';
  }
}
