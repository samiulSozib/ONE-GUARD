function offsetMinutes(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const wall = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return Math.round((wall - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/** How far the viewer's clock is ahead of (+) or behind (-) the site clock. */
export function formatTimezoneDiff(siteTimezone: string, viewerTimezone: string): string {
  try {
    const now = new Date();
    const diff = offsetMinutes(viewerTimezone, now) - offsetMinutes(siteTimezone, now);
    if (diff === 0) return "Same";
    const abs = Math.abs(diff);
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    return `${diff > 0 ? "+" : "-"}${hours}h${minutes ? ` ${minutes}m` : ""}`;
  } catch {
    return "N/A";
  }
}
