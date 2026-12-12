import { ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  computePairMetrics,
  computePairTransforms,
  getAnchorScrollOffset,
  PairMetrics,
  SlideDirection,
} from '../../utils/horizontalScrollPair';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export interface HorizontalPanelConfig {
  id: string;
  label: string;
  bgClassName: string;
  theme: 'light' | 'dark';
  content: ReactNode;
}

interface HorizontalScrollPairProps {
  pairId: string;
  direction: SlideDirection;
  firstPanel: HorizontalPanelConfig;
  secondPanel: HorizontalPanelConfig;
}

export function HorizontalScrollPair({
  pairId,
  direction,
  firstPanel,
  secondPanel,
}: HorizontalScrollPairProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activePanelIndex, setActivePanelIndex] = useState<0 | 1>(0);

  const outerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const firstContentRef = useRef<HTMLDivElement>(null);
  const secondContentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);

  const metricsRef = useRef<PairMetrics>(
    computePairMetrics({
      firstHeight: 900,
      secondHeight: 900,
      viewportWidth: 1200,
      viewportHeight: 900,
    })
  );
  const activePanelRef = useRef<0 | 1>(0);
  const scrollRafRef = useRef<number | null>(null);
  const measureRafRef = useRef<number | null>(null);
  const userScrolledRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const applyTransforms = useCallback(() => {
    const outerEl = outerRef.current;
    const trackEl = trackRef.current;
    const firstEl = firstContentRef.current;
    const secondEl = secondContentRef.current;
    if (!outerEl || !trackEl || !firstEl || !secondEl) return;

    const scrolledPx = -outerEl.getBoundingClientRect().top;
    const state = computePairTransforms(scrolledPx, metricsRef.current, direction);

    trackEl.style.transform = `translate3d(${state.trackX}px, 0, 0)`;
    firstEl.style.transform = `translate3d(0, ${state.firstY}px, 0)`;
    secondEl.style.transform = `translate3d(0, ${state.secondY}px, 0)`;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${state.overallProgress})`;
    }

    if (activePanelRef.current !== state.activePanelIndex) {
      activePanelRef.current = state.activePanelIndex;
      setActivePanelIndex(state.activePanelIndex);
    }
  }, [direction]);

  const measureAndApply = useCallback(() => {
    const outerEl = outerRef.current;
    const stickyEl = stickyRef.current;
    const firstEl = firstContentRef.current;
    const secondEl = secondContentRef.current;
    if (!outerEl || !stickyEl || !firstEl || !secondEl) return;

    const nextMetrics = computePairMetrics({
      firstHeight: firstEl.scrollHeight,
      secondHeight: secondEl.scrollHeight,
      viewportWidth: stickyEl.clientWidth || window.innerWidth,
      viewportHeight: stickyEl.clientHeight || window.innerHeight,
    });

    metricsRef.current = nextMetrics;
    const nextHeight = `${nextMetrics.outerHeight}px`;
    if (outerEl.style.height !== nextHeight) {
      outerEl.style.height = nextHeight;
    }
    applyTransforms();
  }, [applyTransforms]);

  const scrollToPanel = useCallback(
    (target: 'first' | 'second', smooth = true) => {
      const outerEl = outerRef.current;
      if (!outerEl) return;

      measureAndApply();
      const outerTopDoc = window.scrollY + outerEl.getBoundingClientRect().top;
      const offset = getAnchorScrollOffset(metricsRef.current, target);
      window.scrollTo({
        top: Math.max(0, Math.round(outerTopDoc + offset)),
        behavior: smooth ? 'smooth' : 'auto',
      });
    },
    [measureAndApply]
  );

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion) return;

    measureAndApply();

    const handleHashNavigation = (smooth = true) => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash === firstPanel.id) {
        scrollToPanel('first', smooth);
      } else if (hash === secondPanel.id) {
        scrollToPanel('second', smooth);
      }
    };

    if (window.location.hash && !userScrolledRef.current) {
      handleHashNavigation(false);
    }

    const scheduleUpdate = () => {
      userScrolledRef.current = true;
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        applyTransforms();
      });
    };

    const scheduleMeasure = () => {
      if (measureRafRef.current !== null) {
        window.cancelAnimationFrame(measureRafRef.current);
      }
      measureRafRef.current = window.requestAnimationFrame(() => {
        measureRafRef.current = null;
        measureAndApply();
      });
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      if (firstContentRef.current) resizeObserver.observe(firstContentRef.current);
      if (secondContentRef.current) resizeObserver.observe(secondContentRef.current);
      if (stickyRef.current) resizeObserver.observe(stickyRef.current);
    }

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measureAndApply();
          if (window.location.hash && !userScrolledRef.current) {
            handleHashNavigation(false);
          }
        }
      });
    }

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute('href') || '';
      const hash = href.slice(1);
      if (hash === firstPanel.id) {
        event.preventDefault();
        window.history.pushState(null, '', href);
        scrollToPanel('first', true);
      } else if (hash === secondPanel.id) {
        event.preventDefault();
        window.history.pushState(null, '', href);
        scrollToPanel('second', true);
      }
    };

    const onHashChange = () => handleHashNavigation(true);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', handleAnchorClick);
      if (resizeObserver) resizeObserver.disconnect();
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      if (measureRafRef.current !== null) {
        window.cancelAnimationFrame(measureRafRef.current);
        measureRafRef.current = null;
      }
    };
  }, [
    prefersReducedMotion,
    measureAndApply,
    applyTransforms,
    scrollToPanel,
    firstPanel.id,
    secondPanel.id,
  ]);

  if (prefersReducedMotion) {
    return (
      <div data-testid={`hscroll-reduced-${pairId}`}>
        <section id={firstPanel.id} className={`py-14 sm:py-20 ${firstPanel.bgClassName}`}>
          {firstPanel.content}
        </section>
        <section id={secondPanel.id} className={`py-14 sm:py-20 ${secondPanel.bgClassName}`}>
          {secondPanel.content}
        </section>
      </div>
    );
  }

  const renderSlot = (panel: HorizontalPanelConfig, slotKey: 'first' | 'second') => {
    const contentRef = slotKey === 'first' ? firstContentRef : secondContentRef;
    return (
      <section
        id={panel.id}
        aria-label={panel.label}
        data-testid={`hscroll-panel-${panel.id}`}
        onFocusCapture={(e) => {
          const targetEl = e.target as HTMLElement | null;
          if (!targetEl || !targetEl.matches(':focus-visible')) return;
          const expectedActive = slotKey === 'first' ? 0 : 1;
          if (activePanelRef.current !== expectedActive) {
            scrollToPanel(slotKey, false);
          }
        }}
        className={`relative w-1/2 h-full overflow-hidden shrink-0 ${panel.bgClassName}`}
      >
        <div
          ref={contentRef}
          data-testid={`hscroll-content-${panel.id}`}
          className="hscroll-panel-min w-full pt-16 pb-24 sm:pt-20 sm:pb-28 flex flex-col justify-center will-change-transform"
        >
          {panel.content}
        </div>
      </section>
    );
  };

  const firstSlot = renderSlot(firstPanel, 'first');
  const secondSlot = renderSlot(secondPanel, 'second');

  const activeTheme = activePanelIndex === 0 ? firstPanel.theme : secondPanel.theme;
  const activeLabel = activePanelIndex === 0 ? firstPanel.label : secondPanel.label;

  return (
    <div
      ref={outerRef}
      data-testid={`hscroll-outer-${pairId}`}
      className="relative w-full"
    >
      <div
        ref={stickyRef}
        data-testid={`hscroll-sticky-${pairId}`}
        className="sticky top-0 hscroll-viewport w-full overflow-hidden"
      >
        <div
          ref={trackRef}
          data-testid={`hscroll-track-${pairId}`}
          className="flex h-full will-change-transform"
          style={{
            width: '200%',
            transform: direction === 'right' ? 'translate3d(-50%, 0, 0)' : 'translate3d(0, 0, 0)',
          }}
        >
          {direction === 'left' ? (
            <>
              {firstSlot}
              {secondSlot}
            </>
          ) : (
            <>
              {secondSlot}
              {firstSlot}
            </>
          )}
        </div>

        {/* Minimal Pinned Progress Indicator */}
        <div
          aria-label={`${pairId} section progress`}
          data-testid={`hscroll-indicator-${pairId}`}
          className={`absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full backdrop-blur-md border transition-colors duration-200 ${
            activeTheme === 'dark'
              ? 'bg-[#1F0716]/75 border-white/25 text-white shadow-[0_8px_24px_-6px_rgba(0,0,0,0.45)]'
              : 'bg-white/92 border-[#E6C5D0] text-[#3D1A2E] shadow-[0_8px_24px_-6px_rgba(61,26,46,0.16)]'
          }`}
        >
          <button
            type="button"
            onClick={() => scrollToPanel('first', true)}
            aria-label={`Show ${firstPanel.label}`}
            aria-current={activePanelIndex === 0 ? 'step' : undefined}
            className="w-6 h-6 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C2185B]"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                activePanelIndex === 0
                  ? activeTheme === 'dark'
                    ? 'w-3 h-3 bg-[#F5D0A9]'
                    : 'w-3 h-3 bg-[#C2185B]'
                  : activeTheme === 'dark'
                  ? 'w-2 h-2 bg-white/40 hover:bg-white/75'
                  : 'w-2 h-2 bg-[#3D1A2E]/25 hover:bg-[#C2185B]/60'
              }`}
            />
          </button>

          <span
            aria-hidden="true"
            className={`w-14 sm:w-20 h-1.5 rounded-full overflow-hidden ${
              activeTheme === 'dark' ? 'bg-white/20' : 'bg-[#F8BBD0]/60'
            }`}
          >
            <span
              ref={progressBarRef}
              className={`block h-full w-full origin-left ${
                activeTheme === 'dark' ? 'bg-[#F5D0A9]' : 'bg-[#C2185B]'
              }`}
              style={{ transform: 'scaleX(0)' }}
            />
          </span>

          <button
            type="button"
            onClick={() => scrollToPanel('second', true)}
            aria-label={`Show ${secondPanel.label}`}
            aria-current={activePanelIndex === 1 ? 'step' : undefined}
            className="w-6 h-6 flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C2185B]"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                activePanelIndex === 1
                  ? activeTheme === 'dark'
                    ? 'w-3 h-3 bg-[#F5D0A9]'
                    : 'w-3 h-3 bg-[#C2185B]'
                  : activeTheme === 'dark'
                  ? 'w-2 h-2 bg-white/40 hover:bg-white/75'
                  : 'w-2 h-2 bg-[#3D1A2E]/25 hover:bg-[#C2185B]/60'
              }`}
            />
          </button>

          <span className="text-[11px] sm:text-xs font-semibold tabular-nums whitespace-nowrap">
            {activePanelIndex + 1}/2
            <span className="hidden sm:inline font-medium opacity-80"> · {activeLabel}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
