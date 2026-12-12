export interface CountdownParts {
  totalMs: number;
  isEnded: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface FormattedEventTime {
  watDate: string;
  watTime: string;
  localTimeLabel: string | null;
  differsFromWat: boolean;
}

const LAGOS_TZ = 'Africa/Lagos';

export function getCountdownParts(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { totalMs: 0, isEnded: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { totalMs: 0, isEnded: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    isEnded: false,
    days,
    hours,
    minutes,
    seconds,
  };
}

function getWallClockSignature(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') {
      map[p.type] = p.value;
    }
  }
  return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}`;
}

export function formatEventDateTime(
  targetIso: string,
  visitorTimeZone?: string
): FormattedEventTime {
  const parsed = new Date(targetIso);
  if (Number.isNaN(parsed.getTime())) {
    return {
      watDate: 'Saturday, 19 December 2026',
      watTime: '7:00 PM WAT',
      localTimeLabel: null,
      differsFromWat: false,
    };
  }

  const watDate = new Intl.DateTimeFormat('en-GB', {
    timeZone: LAGOS_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);

  const watTimeRaw = new Intl.DateTimeFormat('en-US', {
    timeZone: LAGOS_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(parsed);

  const watTime = `${watTimeRaw} WAT`;

  const resolvedTz =
    visitorTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || LAGOS_TZ;

  try {
    const watSig = getWallClockSignature(parsed, LAGOS_TZ);
    const localSig = getWallClockSignature(parsed, resolvedTz);

    if (watSig === localSig) {
      return {
        watDate,
        watTime,
        localTimeLabel: null,
        differsFromWat: false,
      };
    }

    const localFormatted = new Intl.DateTimeFormat('en-US', {
      timeZone: resolvedTz,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(parsed);

    return {
      watDate,
      watTime,
      localTimeLabel: localFormatted,
      differsFromWat: true,
    };
  } catch {
    return {
      watDate,
      watTime,
      localTimeLabel: null,
      differsFromWat: false,
    };
  }
}

/**
 * Converts an ISO timestamp into YYYY-MM-DDTHH:mm in Africa/Lagos (UTC+1)
 * for HTML <input type="datetime-local">.
 */
export function toLagosDateTimeInput(iso: string): string {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) {
    return '2026-12-19T19:00';
  }
  // Africa/Lagos is permanently UTC+1 (no DST)
  const lagosMs = ms + 60 * 60 * 1000;
  const d = new Date(lagosMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}:${pad(d.getUTCMinutes())}`;
}

/**
 * Converts a YYYY-MM-DDTHH:mm value from <input type="datetime-local">
 * into an ISO-8601 string with explicit +01:00 (Africa/Lagos) offset.
 */
export function fromLagosDateTimeInput(localVal: string): string {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(localVal.trim());
  if (!match) {
    return '2026-12-19T19:00:00+01:00';
  }
  return `${match[1]}T${match[2]}:00+01:00`;
}
