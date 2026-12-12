import { KeyboardEvent, TouchEvent, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Quote } from 'lucide-react';
import { TestimonialItem } from '../../types/content';
import { sanitizeHttpsUrl } from '../../utils/security';
import {
  clampSlideIndex,
  getMaxSlideIndex,
  getVisibleRangeLabel,
  stepSlideIndex,
} from '../../utils/testimonialSlider';

interface TestimonialSliderProps {
  testimonials: TestimonialItem[];
}

export function TestimonialSlider({ testimonials }: TestimonialSliderProps) {
  const total = testimonials.length;
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const desktopMq = window.matchMedia('(min-width: 768px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    setIsDesktop(desktopMq.matches);
    setPrefersReducedMotion(motionMq.matches);

    desktopMq.addEventListener('change', onDesktopChange);
    motionMq.addEventListener('change', onMotionChange);
    return () => {
      desktopMq.removeEventListener('change', onDesktopChange);
      motionMq.removeEventListener('change', onMotionChange);
    };
  }, []);

  const visibleCount = isDesktop && total > 1 ? 2 : 1;
  const maxIndex = getMaxSlideIndex(total, visibleCount);
  const activeIndex = clampSlideIndex(currentIndex, total, visibleCount);
  const canNavigate = maxIndex > 0;

  useEffect(() => {
    if (!canNavigate || isPaused || isHovered || isFocusedWithin || prefersReducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => stepSlideIndex(prev, 1, total, visibleCount));
    }, 6000);

    return () => window.clearInterval(timer);
  }, [canNavigate, isPaused, isHovered, isFocusedWithin, prefersReducedMotion, total, visibleCount]);

  if (total === 0) return null;

  const goPrev = () => {
    setCurrentIndex((prev) => stepSlideIndex(prev, -1, total, visibleCount));
  };

  const goNext = () => {
    setCurrentIndex((prev) => stepSlideIndex(prev, 1, total, visibleCount));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigate) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!canNavigate || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !canNavigate || e.changedTouches.length === 0) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const rangeLabel = getVisibleRangeLabel(activeIndex, total, visibleCount);
  const trackWidthPercent = (total / visibleCount) * 100;
  const translatePercent = (activeIndex / total) * 100;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Masterclass participant testimonials"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocusedWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
      onKeyDown={handleKeyDown}
      className="mt-8"
      data-testid="testimonial-slider"
    >
      {/* Controls Bar */}
      {canNavigate && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p
            className="text-xs sm:text-sm font-semibold text-[#7A4B63] tabular-nums"
            aria-live="polite"
          >
            Showing {rangeLabel}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? 'Resume automatic slide change' : 'Pause automatic slide change'}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-white border border-[#F3D9B8] text-xs font-semibold text-[#5E364D] hover:text-[#C2185B] hover:border-[#C2185B]/60 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous testimonial"
              className="w-11 h-11 rounded-full bg-white border border-[#F3D9B8] text-[#3D1A2E] hover:bg-[#FCE4EC] hover:border-[#C2185B] hover:text-[#C2185B] shadow-[0_6px_16px_-6px_rgba(181,123,69,0.16)] flex items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next testimonial"
              className="w-11 h-11 rounded-full bg-white border border-[#F3D9B8] text-[#3D1A2E] hover:bg-[#FCE4EC] hover:border-[#C2185B] hover:text-[#C2185B] shadow-[0_6px_16px_-6px_rgba(181,123,69,0.16)] flex items-center justify-center transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Sliding Track Viewport */}
      <div
        className="overflow-hidden -mx-2.5 sm:-mx-3 pt-2 pb-5 -mb-4"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          data-testid="testimonial-track"
          className="flex items-stretch transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none will-change-transform"
          style={{
            width: `${trackWidthPercent}%`,
            transform: `translate3d(-${translatePercent}%, 0, 0)`,
          }}
        >
          {testimonials.map((t, idx) => {
            const safeImg = !failedImages[t.id] ? sanitizeHttpsUrl(t.image_url) : '';
            const isVisibleCard = idx >= activeIndex && idx < activeIndex + visibleCount;

            return (
              <div
                key={t.id}
                style={{ width: `${100 / total}%` }}
                className="px-2.5 sm:px-3 shrink-0"
                aria-hidden={!isVisibleCard}
              >
                <figure className="h-full rounded-[24px] bg-white border border-[#F3D9B8] p-6 sm:p-8 shadow-[0_10px_28px_-8px_rgba(181,123,69,0.12)] flex flex-col justify-between gap-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
                      <Quote className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-medium text-[#7A4B63]">
                      Past Masterclass Attendee
                    </span>
                  </div>

                  {safeImg && (
                    <div className="rounded-2xl overflow-hidden border border-[#F8BBD0]/50 bg-[#FFF5F7]">
                      <img
                        src={safeImg}
                        alt={`Feedback from ${t.name}`}
                        width={640}
                        height={192}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((prev) => ({ ...prev, [t.id]: true }))}
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  )}

                  <blockquote className="text-[15px] sm:text-base text-[#3D1A2E] leading-[1.75] flex-1">
                    “{t.text}”
                  </blockquote>

                  <figcaption className="pt-4 border-t border-[#F8E7D3] flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#3D1A2E]">{t.name}</span>
                    <span className="text-xs font-medium text-[#9D174B]">debbiekay.health</span>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Indicators */}
      {canNavigate && (
        <div
          className="mt-5 flex items-center justify-center gap-1"
          role="group"
          aria-label="Choose testimonial slide"
        >
          {Array.from({ length: maxIndex + 1 }, (_, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1} of ${maxIndex + 1}`}
                aria-current={isActive ? 'true' : undefined}
                className="min-w-[36px] min-h-[44px] flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`h-2.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    isActive ? 'w-8 bg-[#C2185B]' : 'w-2.5 bg-[#E6C5D0] hover:bg-[#C2185B]/60'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
