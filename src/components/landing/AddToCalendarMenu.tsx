import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, Download, ExternalLink } from 'lucide-react';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../../utils/calendar';

interface AddToCalendarMenuProps {
  title: string;
  description: string;
  startIso: string;
  venue: string;
}

export function AddToCalendarMenu({
  title,
  description,
  startIso,
  venue,
}: AddToCalendarMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const calendarInput = {
    title,
    description,
    startIso,
    durationMinutes: 90,
    location: venue,
  };

  const googleUrl = buildGoogleCalendarUrl(calendarInput);

  return (
    <div ref={containerRef} className="relative w-full sm:w-auto inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full text-sm font-medium text-[#C2185B] bg-white border border-[#C2185B]/45 hover:bg-[#FFF5F7] hover:border-[#C2185B] hover:-translate-y-0.5 shadow-[0_6px_18px_-6px_rgba(194,24,91,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <CalendarPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Add to Calendar</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute left-1/2 -translate-x-1/2 mt-2 w-64 rounded-[20px] bg-white border border-[#F8BBD0]/80 shadow-[0_14px_32px_-8px_rgba(194,24,91,0.2)] p-1.5 z-30"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              downloadIcsFile(calendarInput);
              setOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left text-sm font-medium text-[#3D1A2E] hover:bg-[#FFF5F7] focus-visible:outline-2 focus-visible:outline-[#C2185B] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            <span>Download .ics file</span>
          </button>
          <a
            role="menuitem"
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left text-sm font-medium text-[#3D1A2E] hover:bg-[#FFF5F7] focus-visible:outline-2 focus-visible:outline-[#C2185B] transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            <span>Add to Google Calendar</span>
          </a>
        </div>
      )}
    </div>
  );
}
