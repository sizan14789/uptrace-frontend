/**
 * Format an ISO UTC timestamp as a concise relative time string.
 */
export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "Never";

  const hasTimezone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const date = new Date(hasTimezone ? iso : `${iso}Z`);
  if (Number.isNaN(date.getTime())) return "Never";

  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));

  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} d ago`;
}

/**
 * Format a check interval (in seconds) into a human-readable unit (e.g. "1 min", "2 min").
 */
export function formatInterval(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = seconds / 60;
  return Number.isInteger(mins) ? `${mins} min` : `${mins.toFixed(1)} min`;
}
