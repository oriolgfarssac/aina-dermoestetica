export type Hours = { day: number; start: string; end: string }[];

export function localClock(timezone: string, now = new Date()) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  });
  const parts = Object.fromEntries(format.formatToParts(now).map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}:${parts.second}` };
}

function utcDate(value: string) {
  return new Date(value + 'T12:00:00Z');
}

export function dateAfter(value: string, days: number) {
  const date = utcDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function validDate(value: string, min: string, max: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < min || value > max) return false;
  const date = utcDate(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

export function dateLabel(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(utcDate(value));
}

const minutes = (clock: string) => {
  const [hours, mins] = clock.split(':').map(Number);
  return hours * 60 + mins;
};

export function isFutureTime(date: string, time: string, clock: ReturnType<typeof localClock>) {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)
    && (date > clock.date || (date === clock.date && `${time}:00` > clock.time));
}

export function preferredTimes(date: string, timezone: string, hours: Hours, step: number, duration: number | undefined, advance: number, now = new Date()) {
  const clock = localClock(timezone, now);
  if (!validDate(date, clock.date, dateAfter(clock.date, advance))) return [];
  const weekday = utcDate(date).getUTCDay() || 7;
  const times = new Set<string>();
  for (const window of hours.filter(({ day }) => day === weekday)) {
    const end = minutes(window.end);
    for (let slot = minutes(window.start); slot < end && slot + (duration ?? 0) <= end; slot += step) {
      const hour = String(Math.floor(slot / 60)).padStart(2, '0');
      const minute = String(slot % 60).padStart(2, '0');
      const time = `${hour}:${minute}`;
      if (isFutureTime(date, time, clock)) times.add(time);
    }
  }
  return [...times].sort();
}

export function message(copy: { greeting: string; request: string; availability: string; closing: string }, entries: [string, string][]) {
  return [copy.greeting, '', copy.request, '', ...entries.map(([key, value]) => `${key}: ${value}`), '', copy.availability, '', copy.closing].join('\n');
}

export function whatsAppLink(number: string, text?: string) {
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
