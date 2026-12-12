export type SlideDirection = 'left' | 'right';

export interface PairMetricsInput {
  firstHeight: number;
  secondHeight: number;
  viewportWidth: number;
  viewportHeight: number;
}

export interface PairMetrics {
  firstOverflow: number;
  secondOverflow: number;
  horizontalDistance: number;
  totalScrollable: number;
  outerHeight: number;
  viewportWidth: number;
  viewportHeight: number;
}

export interface PairTransformState {
  phase: 'A' | 'B' | 'C';
  overallProgress: number;
  horizontalProgress: number;
  trackX: number;
  firstY: number;
  secondY: number;
  activePanelIndex: 0 | 1;
}

export function computePairMetrics(input: PairMetricsInput): PairMetrics {
  const vpW = Math.max(1, Math.round(input.viewportWidth));
  const vpH = Math.max(1, Math.round(input.viewportHeight));
  const firstOverflow = Math.max(0, Math.ceil(input.firstHeight - vpH));
  const secondOverflow = Math.max(0, Math.ceil(input.secondHeight - vpH));
  const horizontalDistance = vpW;
  const totalScrollable = firstOverflow + horizontalDistance + secondOverflow;
  const outerHeight = totalScrollable + vpH;

  return {
    firstOverflow,
    secondOverflow,
    horizontalDistance,
    totalScrollable,
    outerHeight,
    viewportWidth: vpW,
    viewportHeight: vpH,
  };
}

export function computePairTransforms(
  scrolledPx: number,
  metrics: PairMetrics,
  direction: SlideDirection
): PairTransformState {
  const clamped = Math.min(Math.max(0, scrolledPx), metrics.totalScrollable);
  const overallProgress =
    metrics.totalScrollable > 0 ? clamped / metrics.totalScrollable : 0;

  let phase: 'A' | 'B' | 'C' = 'A';
  let firstY = 0;
  let secondY = 0;
  let horizontalProgress = 0;

  if (clamped <= metrics.firstOverflow) {
    phase = 'A';
    firstY = -clamped;
    secondY = 0;
    horizontalProgress = 0;
  } else if (clamped <= metrics.firstOverflow + metrics.horizontalDistance) {
    phase = 'B';
    firstY = -metrics.firstOverflow;
    secondY = 0;
    horizontalProgress =
      metrics.horizontalDistance > 0
        ? (clamped - metrics.firstOverflow) / metrics.horizontalDistance
        : 1;
  } else {
    phase = 'C';
    firstY = -metrics.firstOverflow;
    horizontalProgress = 1;
    secondY = -(clamped - metrics.firstOverflow - metrics.horizontalDistance);
  }

  const trackX =
    (direction === 'left'
      ? -horizontalProgress * metrics.viewportWidth
      : -(1 - horizontalProgress) * metrics.viewportWidth) || 0;

  const activePanelIndex: 0 | 1 = horizontalProgress >= 0.5 ? 1 : 0;

  return {
    phase,
    overallProgress,
    horizontalProgress,
    trackX,
    firstY: firstY || 0,
    secondY: secondY || 0,
    activePanelIndex,
  };
}

export function getAnchorScrollOffset(
  metrics: PairMetrics,
  targetPanel: 'first' | 'second'
): number {
  if (targetPanel === 'first') return 0;
  return metrics.firstOverflow + metrics.horizontalDistance;
}
