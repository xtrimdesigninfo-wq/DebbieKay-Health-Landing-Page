import { useEffect, useState } from 'react';
import { getCountdownParts } from '../../utils/countdown';

interface CountdownTimerProps {
  targetIso: string;
  endedText: string;
  variant?: 'light' | 'dark';
}

type UnitKey = 'days' | 'hours' | 'minutes' | 'seconds';

export function CountdownTimer({
  targetIso,
  endedText,
  variant = 'light',
}: CountdownTimerProps) {
  const [state, setState] = useState(() => ({
    targetIso,
    parts: getCountdownParts(targetIso),
    changed: {
      days: false,
      hours: false,
      minutes: false,
      seconds: false,
    } as Record<UnitKey, boolean>,
  }));

  useEffect(() => {
    const updateParts = () => {
      setState((prev) => {
        const next = getCountdownParts(targetIso);
        if (
          prev.targetIso === targetIso &&
          next.days === prev.parts.days &&
          next.hours === prev.parts.hours &&
          next.minutes === prev.parts.minutes &&
          next.seconds === prev.parts.seconds &&
          next.isEnded === prev.parts.isEnded
        ) {
          return prev;
        }
        return {
          targetIso,
          parts: next,
          changed: {
            days: prev.targetIso === targetIso && next.days !== prev.parts.days,
            hours: prev.targetIso === targetIso && next.hours !== prev.parts.hours,
            minutes: prev.targetIso === targetIso && next.minutes !== prev.parts.minutes,
            seconds: prev.targetIso === targetIso && next.seconds !== prev.parts.seconds,
          },
        };
      });
    };

    updateParts();
    const timer = window.setInterval(updateParts, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  const { parts, changed } = state;

  if (parts.isEnded) {
    return (
      <div
        role="status"
        className={`rounded-[20px] px-5 py-4 text-sm sm:text-base font-medium leading-relaxed ${
          variant === 'dark'
            ? 'bg-white/15 text-white border border-white/30'
            : 'bg-white text-[#3D1A2E] border border-[#F8BBD0] shadow-[0_8px_24px_-6px_rgba(194,24,91,0.1)]'
        }`}
      >
        {endedText}
      </div>
    );
  }

  const cells: Array<{ key: UnitKey; label: string; value: number }> = [
    { key: 'days', label: 'Days', value: parts.days },
    { key: 'hours', label: 'Hours', value: parts.hours },
    { key: 'minutes', label: 'Minutes', value: parts.minutes },
    { key: 'seconds', label: 'Seconds', value: parts.seconds },
  ];

  return (
    <div aria-label="Countdown to live class" className="w-full max-w-md mx-auto">
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {cells.map((cell) => {
          const formatted = String(cell.value).padStart(2, '0');
          return (
            <div
              key={cell.label}
              className={`min-w-0 rounded-[20px] px-1.5 sm:px-2 py-3.5 text-center ${
                variant === 'dark'
                  ? 'bg-white/15 border border-white/25 text-white'
                  : 'bg-white border border-[#F8BBD0]/75 text-[#3D1A2E] shadow-[0_8px_22px_-6px_rgba(194,24,91,0.11)]'
              }`}
            >
              <div className="countdown-digit-stage text-2xl sm:text-3xl font-bold tabular-nums leading-none">
                <span key={formatted} className={changed[cell.key] ? 'countdown-digit-tick' : undefined}>
                  {formatted}
                </span>
              </div>
              <div
                className={`mt-1.5 text-[11px] sm:text-xs font-medium ${
                  variant === 'dark' ? 'text-pink-100' : 'text-[#6B4559]'
                }`}
              >
                {cell.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
