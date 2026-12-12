import { useEffect, useState } from 'react';
import { getCountdownParts } from '../../utils/countdown';

interface CountdownTimerProps {
  targetIso: string;
  endedText: string;
  variant?: 'light' | 'dark';
}

export function CountdownTimer({
  targetIso,
  endedText,
  variant = 'light',
}: CountdownTimerProps) {
  const [parts, setParts] = useState(() => getCountdownParts(targetIso));

  useEffect(() => {
    setParts(getCountdownParts(targetIso));
    const timer = window.setInterval(() => {
      setParts(getCountdownParts(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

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

  const cells = [
    { label: 'Days', value: parts.days },
    { label: 'Hours', value: parts.hours },
    { label: 'Minutes', value: parts.minutes },
    { label: 'Seconds', value: parts.seconds },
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
                <span key={formatted} className="countdown-digit-tick">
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
