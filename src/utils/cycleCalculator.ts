export type CyclePhaseId = 'menstrual' | 'follicular' | 'fertile' | 'ovulation' | 'luteal';

export interface CycleDayInfo {
  cycleDay: number;
  isoDate: string;
  formattedShort: string;
  phase: CyclePhaseId;
  phaseLabel: string;
  fertilityLevel: 'Low' | 'Rising' | 'High' | 'Peak';
  isToday: boolean;
}

export interface CyclePhaseSummary {
  id: CyclePhaseId;
  title: string;
  startDay: number;
  endDay: number;
  startDateIso: string;
  endDateIso: string;
  dateRangeLabel: string;
  description: string;
}

export interface CycleCalculationResult {
  lastPeriodStartIso: string;
  cycleLength: number;
  periodLength: number;
  ovulationDay: number;
  ovulationDateIso: string;
  ovulationDateLabel: string;
  fertileStartDay: number;
  fertileEndDay: number;
  fertileStartIso: string;
  fertileEndIso: string;
  fertileRangeLabel: string;
  nextPeriodIso: string;
  nextPeriodLabel: string;
  currentCycleDay: number;
  currentPhase: CyclePhaseId;
  currentPhaseLabel: string;
  currentPhaseDescription: string;
  isProjectedCycle: boolean;
  phases: CyclePhaseSummary[];
  days: CycleDayInfo[];
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function parseIsoDateUtc(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month, day));
}

export function formatUtcIso(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addUtcDays(isoDate: string, daysToAdd: number): string {
  const base = parseIsoDateUtc(isoDate);
  return formatUtcIso(new Date(base.getTime() + daysToAdd * MS_PER_DAY));
}

export function diffUtcDays(startIso: string, endIso: string): number {
  const start = parseIsoDateUtc(startIso).getTime();
  const end = parseIsoDateUtc(endIso).getTime();
  return Math.round((end - start) / MS_PER_DAY);
}

export function formatDateLong(isoDate: string): string {
  const d = parseIsoDateUtc(isoDate);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateShort(isoDate: string): string {
  const d = parseIsoDateUtc(isoDate);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
  }).format(d);
}

export function formatDateRange(startIso: string, endIso: string): string {
  if (startIso === endIso) return formatDateLong(startIso);
  const start = parseIsoDateUtc(startIso);
  const end = parseIsoDateUtc(endIso);
  if (start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${formatDateShort(startIso)} – ${formatDateLong(endIso)}`;
  }
  return `${formatDateLong(startIso)} – ${formatDateLong(endIso)}`;
}

export function getTodayLocalIso(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(n)));
}

const PHASE_LABELS: Record<CyclePhaseId, string> = {
  menstrual: 'Menstrual Phase',
  follicular: 'Follicular Phase',
  fertile: 'Fertile Window',
  ovulation: 'Estimated Ovulation',
  luteal: 'Luteal Phase',
};

const PHASE_DESCRIPTIONS: Record<CyclePhaseId, string> = {
  menstrual:
    'Period days. Bleeding occurs as the uterine lining sheds. Fertility is typically low, though shorter cycles can ovulate soon after bleeding ends.',
  follicular:
    'Pre-ovulation phase while your body prepares an egg. Hormone levels begin rising toward your fertile window.',
  fertile:
    'Sperm can survive up to 5 days in cervical mucus waiting for ovulation. This window carries a high chance of pregnancy.',
  ovulation:
    'Peak fertility day when an egg is typically released (around 14 days before your next period).',
  luteal:
    'Post-ovulation phase after the egg window closes. Progesterone rises while the body prepares for the next cycle or early pregnancy.',
};

export function calculateCyclePhases(params: {
  lastPeriodStartIso: string;
  cycleLength: number;
  periodLength: number;
  todayIso?: string;
}): CycleCalculationResult {
  const safeCycleLength = clamp(params.cycleLength, 21, 40);
  const safePeriodLength = clamp(params.periodLength, 2, Math.min(8, safeCycleLength - 7));
  const todayIso = params.todayIso || getTodayLocalIso();

  const rawInputLmp = formatUtcIso(parseIsoDateUtc(params.lastPeriodStartIso));
  const daysSinceRawLmp = diffUtcDays(rawInputLmp, todayIso);

  let activeCycleStartIso = rawInputLmp;
  let isProjectedCycle = false;

  if (daysSinceRawLmp >= safeCycleLength) {
    const completedCycles = Math.floor(daysSinceRawLmp / safeCycleLength);
    activeCycleStartIso = addUtcDays(rawInputLmp, completedCycles * safeCycleLength);
    isProjectedCycle = true;
  }

  // Standard luteal phase estimate: ovulation happens ~14 days before the next expected period
  const ovulationDay = clamp(safeCycleLength - 14, safePeriodLength + 1, safeCycleLength - 4);
  const fertileStartDay = Math.max(1, ovulationDay - 5);
  const fertileEndDay = Math.min(safeCycleLength, ovulationDay + 1);

  const dayToIso = (day: number) => addUtcDays(activeCycleStartIso, day - 1);

  const ovulationDateIso = dayToIso(ovulationDay);
  const fertileStartIso = dayToIso(fertileStartDay);
  const fertileEndIso = dayToIso(fertileEndDay);
  const nextPeriodIso = addUtcDays(activeCycleStartIso, safeCycleLength);

  const classifyDay = (day: number): CyclePhaseId => {
    if (day === ovulationDay) return 'ovulation';
    if (day >= fertileStartDay && day <= fertileEndDay) return 'fertile';
    if (day <= safePeriodLength) return 'menstrual';
    if (day < fertileStartDay) return 'follicular';
    return 'luteal';
  };

  const days: CycleDayInfo[] = [];
  for (let d = 1; d <= safeCycleLength; d += 1) {
    const isoDate = dayToIso(d);
    const phase = classifyDay(d);
    let fertilityLevel: CycleDayInfo['fertilityLevel'] = 'Low';
    if (phase === 'ovulation') fertilityLevel = 'Peak';
    else if (phase === 'fertile') fertilityLevel = d >= ovulationDay - 2 ? 'High' : 'Rising';

    days.push({
      cycleDay: d,
      isoDate,
      formattedShort: formatDateShort(isoDate),
      phase,
      phaseLabel: PHASE_LABELS[phase],
      fertilityLevel,
      isToday: isoDate === todayIso,
    });
  }

  const phases: CyclePhaseSummary[] = [];

  // 1. Menstrual (only up to before fertile window if overlap on ultra-short 21-day cycle, else 1..periodLength)
  const menstrualEnd = Math.min(safePeriodLength, fertileStartDay - 1);
  if (menstrualEnd >= 1) {
    phases.push({
      id: 'menstrual',
      title: PHASE_LABELS.menstrual,
      startDay: 1,
      endDay: menstrualEnd,
      startDateIso: dayToIso(1),
      endDateIso: dayToIso(menstrualEnd),
      dateRangeLabel: formatDateRange(dayToIso(1), dayToIso(menstrualEnd)),
      description: PHASE_DESCRIPTIONS.menstrual,
    });
  } else {
    phases.push({
      id: 'menstrual',
      title: PHASE_LABELS.menstrual,
      startDay: 1,
      endDay: safePeriodLength,
      startDateIso: dayToIso(1),
      endDateIso: dayToIso(safePeriodLength),
      dateRangeLabel: formatDateRange(dayToIso(1), dayToIso(safePeriodLength)),
      description: PHASE_DESCRIPTIONS.menstrual,
    });
  }

  // 2. Follicular (between period end and fertile window start)
  if (fertileStartDay > safePeriodLength + 1) {
    const folStart = safePeriodLength + 1;
    const folEnd = fertileStartDay - 1;
    phases.push({
      id: 'follicular',
      title: PHASE_LABELS.follicular,
      startDay: folStart,
      endDay: folEnd,
      startDateIso: dayToIso(folStart),
      endDateIso: dayToIso(folEnd),
      dateRangeLabel: formatDateRange(dayToIso(folStart), dayToIso(folEnd)),
      description: PHASE_DESCRIPTIONS.follicular,
    });
  }

  // 3. Fertile Window (includes ovulation peak)
  phases.push({
    id: 'fertile',
    title: 'Fertile Window & Ovulation',
    startDay: fertileStartDay,
    endDay: fertileEndDay,
    startDateIso: fertileStartIso,
    endDateIso: fertileEndIso,
    dateRangeLabel: formatDateRange(fertileStartIso, fertileEndIso),
    description: PHASE_DESCRIPTIONS.fertile,
  });

  // 4. Luteal
  if (fertileEndDay < safeCycleLength) {
    const lutStart = fertileEndDay + 1;
    const lutEnd = safeCycleLength;
    phases.push({
      id: 'luteal',
      title: PHASE_LABELS.luteal,
      startDay: lutStart,
      endDay: lutEnd,
      startDateIso: dayToIso(lutStart),
      endDateIso: dayToIso(lutEnd),
      dateRangeLabel: formatDateRange(dayToIso(lutStart), dayToIso(lutEnd)),
      description: PHASE_DESCRIPTIONS.luteal,
    });
  }

  const daysIntoActiveCycle = diffUtcDays(activeCycleStartIso, todayIso);
  const currentCycleDay =
    daysIntoActiveCycle >= 0 && daysIntoActiveCycle < safeCycleLength
      ? daysIntoActiveCycle + 1
      : 1;
  const currentPhase = classifyDay(currentCycleDay);

  return {
    lastPeriodStartIso: activeCycleStartIso,
    cycleLength: safeCycleLength,
    periodLength: safePeriodLength,
    ovulationDay,
    ovulationDateIso,
    ovulationDateLabel: formatDateLong(ovulationDateIso),
    fertileStartDay,
    fertileEndDay,
    fertileStartIso,
    fertileEndIso,
    fertileRangeLabel: formatDateRange(fertileStartIso, fertileEndIso),
    nextPeriodIso,
    nextPeriodLabel: formatDateLong(nextPeriodIso),
    currentCycleDay,
    currentPhase,
    currentPhaseLabel: PHASE_LABELS[currentPhase],
    currentPhaseDescription: PHASE_DESCRIPTIONS[currentPhase],
    isProjectedCycle,
    phases,
    days,
  };
}
