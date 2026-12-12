import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CalendarHeart,
  Droplets,
  Flower2,
  Heart,
  Info,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { LandingData } from '../../types/content';
import {
  addUtcDays,
  calculateCyclePhases,
  CycleDayInfo,
  CyclePhaseId,
  formatDateLong,
  getTodayLocalIso,
} from '../../utils/cycleCalculator';
import { sanitizeHttpsUrl } from '../../utils/security';
import { WhatsAppJoinButton } from '../landing/WhatsAppJoinButton';

interface CycleCalculatorPageProps {
  data: LandingData;
}

const DEFAULT_WHATSAPP_URL = 'https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2';
const DEFAULT_CTA_LABEL = 'Click To Save Your Spot Now!';

function resolveWhatsAppUrl(rawUrl: string | undefined): string {
  if (!rawUrl || rawUrl.includes('REPLACE_ME')) {
    return DEFAULT_WHATSAPP_URL;
  }
  return sanitizeHttpsUrl(rawUrl, DEFAULT_WHATSAPP_URL);
}

function resolveCtaLabel(rawLabel: string | undefined): string {
  if (!rawLabel || rawLabel === 'Join The Discussion Now Before The Class') {
    return DEFAULT_CTA_LABEL;
  }
  return rawLabel;
}

const PHASE_STYLES: Record<
  CyclePhaseId,
  {
    tileBg: string;
    tileBorder: string;
    tileText: string;
    badgeBg: string;
    badgeText: string;
    shortLabel: string;
  }
> = {
  menstrual: {
    tileBg: 'bg-[#FFE4EA] hover:bg-[#FFD3DD]',
    tileBorder: 'border-[#F4A8BC]',
    tileText: 'text-[#881337]',
    badgeBg: 'bg-[#FFE4EA] border-[#F4A8BC]',
    badgeText: 'text-[#881337]',
    shortLabel: 'Period',
  },
  follicular: {
    tileBg: 'bg-[#FFF5E8] hover:bg-[#FFECD4]',
    tileBorder: 'border-[#E9CFAF]',
    tileText: 'text-[#5C3A1B]',
    badgeBg: 'bg-[#FFF5E8] border-[#E9CFAF]',
    badgeText: 'text-[#5C3A1B]',
    shortLabel: 'Follicular',
  },
  fertile: {
    tileBg: 'bg-[#F3E8FF] hover:bg-[#E9D5FF]',
    tileBorder: 'border-[#C084FC]',
    tileText: 'text-[#581C87]',
    badgeBg: 'bg-[#F3E8FF] border-[#C084FC]',
    badgeText: 'text-[#581C87]',
    shortLabel: 'Fertile',
  },
  ovulation: {
    tileBg: 'bg-[#C2185B] hover:bg-[#9D144B]',
    tileBorder: 'border-[#880E4F]',
    tileText: 'text-white',
    badgeBg: 'bg-[#C2185B] border-[#880E4F]',
    badgeText: 'text-white',
    shortLabel: 'Ovulation',
  },
  luteal: {
    tileBg: 'bg-[#F8FAFC] hover:bg-[#F1F5F9]',
    tileBorder: 'border-[#CBD5E1]',
    tileText: 'text-[#334155]',
    badgeBg: 'bg-[#F1F5F9] border-[#CBD5E1]',
    badgeText: 'text-[#334155]',
    shortLabel: 'Luteal',
  },
};

function PhaseIcon({ phase, className = 'w-4 h-4' }: { phase: CyclePhaseId; className?: string }) {
  switch (phase) {
    case 'menstrual':
      return <Droplets className={className} aria-hidden="true" />;
    case 'follicular':
      return <Sun className={className} aria-hidden="true" />;
    case 'fertile':
      return <Heart className={className} aria-hidden="true" />;
    case 'ovulation':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'luteal':
    default:
      return <Moon className={className} aria-hidden="true" />;
  }
}

export function CycleCalculatorPage({ data }: CycleCalculatorPageProps) {
  const { siteContent } = data;
  const todayIso = useMemo(() => getTodayLocalIso(), []);
  const defaultLmp = useMemo(() => addUtcDays(todayIso, -10), [todayIso]);

  const [lastPeriodStart, setLastPeriodStart] = useState<string>(defaultLmp);
  const [cycleLength, setCycleLength] = useState<number>(28);
  const [periodLength, setPeriodLength] = useState<number>(5);
  const [selectedDayNum, setSelectedDayNum] = useState<number | null>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Cycle Phase Calculator | debbiekay.health';
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const result = useMemo(
    () =>
      calculateCyclePhases({
        lastPeriodStartIso: lastPeriodStart,
        cycleLength,
        periodLength,
        todayIso,
      }),
    [lastPeriodStart, cycleLength, periodLength, todayIso]
  );

  const inspectedDay: CycleDayInfo = useMemo(() => {
    if (selectedDayNum !== null) {
      const found = result.days.find((d) => d.cycleDay === selectedDayNum);
      if (found) return found;
    }
    return (
      result.days.find((d) => d.cycleDay === result.currentCycleDay) ?? result.days[0]
    );
  }, [result, selectedDayNum]);

  const heroCtaUrl = resolveWhatsAppUrl(siteContent.ctas.heroCta.url);
  const primaryJoinLabel = resolveCtaLabel(siteContent.ctas.heroCta.label);
  const tiktokUrl = sanitizeHttpsUrl(
    siteContent.tiktok_url,
    'https://www.tiktok.com/@debbiekay.health'
  );

  const handleReset = () => {
    setLastPeriodStart(defaultLmp);
    setCycleLength(28);
    setPeriodLength(5);
    setSelectedDayNum(null);
  };

  return (
    <div className="min-h-screen bg-[#FFF1F5] text-[#3D1A2E] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#880E4F] via-[#AD1457] to-[#C2185B] text-white border-b border-white/15 shadow-[0_4px_18px_-4px_rgba(136,14,79,0.3)]">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white hover:text-[#FCE7F3] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Live Class</span>
          </Link>

          <span className="text-xs sm:text-sm font-semibold tracking-wide text-white whitespace-nowrap truncate">
            Cycle Phase Calculator
          </span>

          <span className="hidden sm:inline-block text-xs text-[#FCE7F3] whitespace-nowrap shrink-0">
            debbiekay.health
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Intro + Interactive Calculator Stage (Soft Blush #FFF1F5) */}
        <section className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-18 bg-[#FFF1F5]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#F8BBD0]/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#E1BEE7]/45 blur-3xl"
          />

          <div className="relative max-w-[1140px] mx-auto px-4 sm:px-6">
            {/* Page Heading */}
            <div className="max-w-2xl mx-auto text-center">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase text-[#9D174B]">
                <CalendarHeart className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
                <span>Interactive Estimation Tool</span>
              </p>
              <h1 className="font-display mt-2 text-[clamp(2rem,4.5vw,3rem)] font-bold text-[#3D1A2E] leading-[1.15] text-balance">
                Cycle Phase <span className="italic text-[#C2185B]">Calculator</span>
              </h1>
              <p className="mt-3 text-base sm:text-lg text-[#5E364D] leading-relaxed">
                Enter the first day of your last period and your average cycle length to estimate
                your fertile window, ovulation day, and current cycle phase.
              </p>
            </div>

            {/* Two-Zone Calculator Workspace */}
            <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Zone: Controls Card */}
              <div className="lg:col-span-5 rounded-[24px] bg-white border border-[#F8BBD0] p-5 sm:p-7 shadow-[0_12px_32px_-8px_rgba(194,24,91,0.14)]">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F8BBD0]/60">
                  <h2 className="font-display text-xl font-bold text-[#3D1A2E]">
                    Your Cycle Details
                  </h2>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2185B] hover:text-[#880E4F] px-2.5 py-1.5 rounded-lg hover:bg-[#FFF1F5] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* 1. Last Period Start Date */}
                <div className="mt-5">
                  <label
                    htmlFor="lmp-date-input"
                    className="block text-sm font-semibold text-[#3D1A2E]"
                  >
                    First day of your last period
                  </label>
                  <div className="mt-2 relative">
                    <input
                      id="lmp-date-input"
                      type="date"
                      value={lastPeriodStart}
                      max={todayIso}
                      min={addUtcDays(todayIso, -120)}
                      onChange={(e) => {
                        if (e.target.value) {
                          setLastPeriodStart(e.target.value);
                          setSelectedDayNum(null);
                        }
                      }}
                      className="w-full min-h-[48px] rounded-2xl border border-[#F8BBD0] bg-[#FFF9FB] px-4 py-2.5 text-base font-medium text-[#3D1A2E] focus:outline-none focus:ring-2 focus:ring-[#C2185B] focus:border-[#C2185B]"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {[
                      { label: 'Today', offset: 0 },
                      { label: '7 days ago', offset: -7 },
                      { label: '14 days ago', offset: -14 },
                      { label: '21 days ago', offset: -21 },
                    ].map((preset) => {
                      const presetIso = addUtcDays(todayIso, preset.offset);
                      const active = lastPeriodStart === presetIso;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setLastPeriodStart(presetIso);
                            setSelectedDayNum(null);
                          }}
                          className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C2185B] border-[#C2185B] text-white'
                              : 'bg-[#FFF5F7] border-[#F8BBD0] text-[#7A3555] hover:bg-[#FCE4EC]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Average Cycle Length */}
                <div className="mt-6 pt-5 border-t border-[#F8BBD0]/50">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="cycle-length-range"
                      className="text-sm font-semibold text-[#3D1A2E]"
                    >
                      Average cycle length
                    </label>
                    <span className="text-base font-bold text-[#C2185B] tabular-nums">
                      {cycleLength} days
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease cycle length"
                      onClick={() => {
                        setCycleLength((c) => Math.max(21, c - 1));
                        setSelectedDayNum(null);
                      }}
                      disabled={cycleLength <= 21}
                      className="w-11 h-11 rounded-xl border border-[#F8BBD0] bg-[#FFF5F7] text-[#C2185B] flex items-center justify-center hover:bg-[#FCE4EC] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <input
                      id="cycle-length-range"
                      type="range"
                      min={21}
                      max={40}
                      step={1}
                      value={cycleLength}
                      onChange={(e) => {
                        setCycleLength(Number(e.target.value));
                        setSelectedDayNum(null);
                      }}
                      className="w-full accent-[#C2185B] cursor-pointer h-2"
                    />

                    <button
                      type="button"
                      aria-label="Increase cycle length"
                      onClick={() => {
                        setCycleLength((c) => Math.min(40, c + 1));
                        setSelectedDayNum(null);
                      }}
                      disabled={cycleLength >= 40}
                      className="w-11 h-11 rounded-xl border border-[#F8BBD0] bg-[#FFF5F7] text-[#C2185B] flex items-center justify-center hover:bg-[#FCE4EC] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#7A4B63] tabular-nums px-14">
                    <span>21d</span>
                    <span>28d (avg)</span>
                    <span>35d</span>
                    <span>40d</span>
                  </div>
                </div>

                {/* 3. Period Duration */}
                <div className="mt-6 pt-5 border-t border-[#F8BBD0]/50">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="period-length-range"
                      className="text-sm font-semibold text-[#3D1A2E]"
                    >
                      Period duration
                    </label>
                    <span className="text-base font-bold text-[#C2185B] tabular-nums">
                      {periodLength} days
                    </span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <button
                      type="button"
                      aria-label="Decrease period duration"
                      onClick={() => {
                        setPeriodLength((p) => Math.max(2, p - 1));
                        setSelectedDayNum(null);
                      }}
                      disabled={periodLength <= 2}
                      className="w-11 h-11 rounded-xl border border-[#F8BBD0] bg-[#FFF5F7] text-[#C2185B] flex items-center justify-center hover:bg-[#FCE4EC] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <input
                      id="period-length-range"
                      type="range"
                      min={2}
                      max={8}
                      step={1}
                      value={periodLength}
                      onChange={(e) => {
                        setPeriodLength(Number(e.target.value));
                        setSelectedDayNum(null);
                      }}
                      className="w-full accent-[#C2185B] cursor-pointer h-2"
                    />

                    <button
                      type="button"
                      aria-label="Increase period duration"
                      onClick={() => {
                        setPeriodLength((p) => Math.min(8, p + 1));
                        setSelectedDayNum(null);
                      }}
                      disabled={periodLength >= 8}
                      className="w-11 h-11 rounded-xl border border-[#F8BBD0] bg-[#FFF5F7] text-[#C2185B] flex items-center justify-center hover:bg-[#FCE4EC] disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#7A4B63] tabular-nums px-14">
                    <span>2d</span>
                    <span>5d (avg)</span>
                    <span>8d</span>
                  </div>
                </div>
              </div>

              {/* Right Zone: Live Results & Interactive Cycle Timeline */}
              <div className="lg:col-span-7 space-y-5">
                {/* Today's Phase Highlight Card (Deep Plum #3B0A2A) */}
                <div className="rounded-[24px] bg-[#3B0A2A] text-white p-6 sm:p-7 shadow-[0_14px_34px_-8px_rgba(59,10,42,0.35)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium text-[#F5D0A9]">
                    <span className="tabular-nums">
                      Today ({formatDateLong(todayIso)}) · Cycle Day {result.currentCycleDay} of{' '}
                      {result.cycleLength}
                    </span>
                    {result.isProjectedCycle && (
                      <span className="text-[#F9A8D4]">Projected current cycle</span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                      <PhaseIcon phase={result.currentPhase} className="w-5 h-5 text-[#F5D0A9]" />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wider text-[#F9A8D4] font-semibold">
                        Current Estimated Phase
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                        {result.currentPhaseLabel}
                      </h2>
                    </div>
                  </div>

                  <p className="mt-3 text-sm sm:text-base text-[#FCE7F3] leading-relaxed">
                    {result.currentPhaseDescription}
                  </p>
                </div>

                {/* Fertile Window & Ovulation Summary Pair */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-[22px] bg-white border border-[#C084FC]/60 p-5 shadow-[0_8px_24px_-6px_rgba(109,40,217,0.08)]">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B21A8]">
                      <Heart className="w-4 h-4 text-[#9333EA]" aria-hidden="true" />
                      <span>Estimated Fertile Window</span>
                    </div>
                    <p className="mt-2 text-lg sm:text-xl font-bold text-[#3D1A2E] tabular-nums">
                      {result.fertileRangeLabel}
                    </p>
                    <p className="mt-1 text-sm text-[#5E364D] tabular-nums">
                      Cycle Days {result.fertileStartDay}–{result.fertileEndDay} · Highest chance of
                      conception
                    </p>
                  </div>

                  <div className="rounded-[22px] bg-white border border-[#F8BBD0] p-5 shadow-[0_8px_24px_-6px_rgba(194,24,91,0.1)]">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9D174B]">
                      <Sparkles className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
                      <span>Estimated Ovulation Day</span>
                    </div>
                    <p className="mt-2 text-lg sm:text-xl font-bold text-[#C2185B] tabular-nums">
                      {result.ovulationDateLabel}
                    </p>
                    <p className="mt-1 text-sm text-[#5E364D] tabular-nums">
                      Cycle Day {result.ovulationDay} · Next period: {result.nextPeriodLabel}
                    </p>
                  </div>
                </div>

                {/* Interactive Day-by-Day Cycle Map */}
                <div className="rounded-[24px] bg-white border border-[#F8BBD0] p-5 sm:p-6 shadow-[0_10px_28px_-8px_rgba(194,24,91,0.12)]">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#3D1A2E]">
                        Interactive {result.cycleLength}-Day Cycle Map
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5E364D]">
                        Tap any day below to inspect its date, phase, and fertility level.
                      </p>
                    </div>
                  </div>

                  {/* Legend (dual-coded icons + color + text) */}
                  <div className="mt-4 flex flex-wrap gap-2.5 text-xs font-medium">
                    {(
                      ['menstrual', 'follicular', 'fertile', 'ovulation', 'luteal'] as CyclePhaseId[]
                    ).map((phaseId) => {
                      const st = PHASE_STYLES[phaseId];
                      return (
                        <span
                          key={phaseId}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${st.badgeBg} ${st.badgeText}`}
                        >
                          <PhaseIcon phase={phaseId} className="w-3.5 h-3.5 shrink-0" />
                          <span>{st.shortLabel}</span>
                        </span>
                      );
                    })}
                  </div>

                  {/* Interactive Day Tiles */}
                  <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
                    {result.days.map((day) => {
                      const st = PHASE_STYLES[day.phase];
                      const isSelected = inspectedDay.cycleDay === day.cycleDay;
                      return (
                        <button
                          key={day.cycleDay}
                          type="button"
                          onClick={() => setSelectedDayNum(day.cycleDay)}
                          aria-pressed={isSelected}
                          aria-label={`Cycle Day ${day.cycleDay}, ${day.formattedShort}, ${day.phaseLabel}, fertility ${day.fertilityLevel}`}
                          className={`min-h-[50px] sm:min-h-[54px] rounded-xl border p-1 flex flex-col items-center justify-center transition-all cursor-pointer tabular-nums ${
                            st.tileBg
                          } ${st.tileBorder} ${st.tileText} ${
                            isSelected
                              ? 'ring-2 ring-[#3D1A2E] ring-offset-1 scale-[1.03]'
                              : ''
                          }`}
                        >
                          <span className="text-xs sm:text-sm font-bold leading-none">
                            D{day.cycleDay}
                          </span>
                          <span className="mt-1 text-[10px] leading-none opacity-85">
                            {day.formattedShort}
                          </span>
                          {day.isToday && (
                            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-tight">
                              Today
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Day Inspector */}
                  <div className="mt-4 rounded-2xl bg-[#FFF8FA] border border-[#F8BBD0]/80 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${
                          PHASE_STYLES[inspectedDay.phase].badgeBg
                        } ${PHASE_STYLES[inspectedDay.phase].badgeText}`}
                      >
                        <PhaseIcon phase={inspectedDay.phase} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#3D1A2E] tabular-nums">
                          Cycle Day {inspectedDay.cycleDay} · {formatDateLong(inspectedDay.isoDate)}
                          {inspectedDay.isToday ? ' (Today)' : ''}
                        </div>
                        <div className="text-xs sm:text-sm text-[#5E364D]">
                          {inspectedDay.phaseLabel}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm font-semibold text-[#3D1A2E] bg-white border border-[#F8BBD0] rounded-xl px-3.5 py-2 shrink-0">
                      Fertility chance:{' '}
                      <span className="text-[#C2185B]">{inspectedDay.fertilityLevel}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Four Phases Breakdown (Warm Cream #FFF8EE) */}
        <section className="py-12 sm:py-16 bg-[#FFF8EE] text-[#3D1A2E]">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5">
                <Flower2 className="w-5 h-5 text-[#C2185B] shrink-0" aria-hidden="true" />
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3D1A2E]">
                  Your Estimated Cycle Breakdown
                </h2>
              </div>
              <p className="mt-2 text-base text-[#5E364D]">
                Here is how your {result.cycleLength}-day cycle maps across each phase.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {result.phases.map((phase) => {
                const st = PHASE_STYLES[phase.id];
                return (
                  <div
                    key={phase.id}
                    className="rounded-[22px] bg-white border border-[#F3D9B8] p-5 sm:p-6 shadow-[0_8px_24px_-6px_rgba(181,123,69,0.09)]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold ${st.badgeBg} ${st.badgeText}`}
                      >
                        <PhaseIcon phase={phase.id} className="w-3.5 h-3.5 shrink-0" />
                        <span>{phase.title}</span>
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#3D1A2E] tabular-nums">
                        Days {phase.startDay}–{phase.endDay}
                      </span>
                    </div>
                    <p className="mt-3 text-base font-bold text-[#C2185B] tabular-nums">
                      {phase.dateRangeLabel}
                    </p>
                    <p className="mt-1.5 text-sm sm:text-base text-[#5E364D] leading-relaxed">
                      {phase.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Educational Caveat & CTA to Free Live Class (Deep Plum-to-Berry Gradient) */}
        <section className="py-14 sm:py-18 bg-gradient-to-br from-[#3B0A2A] via-[#6B1045] to-[#9D174D] text-white">
          <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#F5D0A9] uppercase tracking-wider">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Why Calendar Counting Alone Can Surprise You</span>
              </div>
              <h2 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-white leading-tight text-balance">
                Want to Know When Your Body Is Truly Fertile — Even With Irregular Cycles?
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#FCE7F3] leading-relaxed">
                This calculator uses standard calendar averages. Stress, travel, illness, PCOS,
                postpartum changes, or natural cycle variation can shift ovulation earlier or later.
                Join Deborah Kayode live on Saturday, 19 December 2026 at 7:00 PM WAT to learn how to
                read your body&apos;s real fertility signs.
              </p>

              <div className="mt-8 w-full flex flex-col sm:flex-row items-center justify-center gap-4">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="calculatorCta"
                />
              </div>

              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#FCE7F3] hover:text-white underline underline-offset-4"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>View full class details &amp; countdown</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1F0716] border-t border-white/10 py-10 text-white">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-white font-semibold">
            <Link to="/" className="hover:text-[#F9A8D4] transition-colors">
              Live Class Home
            </Link>
            <span aria-hidden="true" className="text-[#F5D0A9]">
              ·
            </span>
            <a
              href={tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F9A8D4] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              TikTok (@debbiekay.health)
            </a>
            <span aria-hidden="true" className="text-[#F5D0A9]">
              ·
            </span>
            <span className="text-[#E5D0DC] font-normal">© 2026</span>
          </div>

          <p className="max-w-2xl text-xs sm:text-sm text-[#E5D0DC] flex items-start justify-center gap-2 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#F5D0A9] mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              This calculator provides estimates for educational purposes only and should not be
              used as a standalone method of contraception or medical diagnosis.
            </span>
          </p>
        </div>
      </footer>
    </div>
  );
}
