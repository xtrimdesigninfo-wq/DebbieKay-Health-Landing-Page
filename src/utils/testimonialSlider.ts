export function getMaxSlideIndex(totalItems: number, visibleCount: number): number {
  if (totalItems <= 0) return 0;
  const safeVisible = Math.max(1, visibleCount);
  return Math.max(0, totalItems - safeVisible);
}

export function clampSlideIndex(
  index: number,
  totalItems: number,
  visibleCount: number
): number {
  const maxIndex = getMaxSlideIndex(totalItems, visibleCount);
  return Math.min(Math.max(0, index), maxIndex);
}

export function stepSlideIndex(
  current: number,
  delta: -1 | 1,
  totalItems: number,
  visibleCount: number
): number {
  const maxIndex = getMaxSlideIndex(totalItems, visibleCount);
  if (maxIndex === 0) return 0;

  const clamped = clampSlideIndex(current, totalItems, visibleCount);
  if (delta === 1) {
    return clamped >= maxIndex ? 0 : clamped + 1;
  }
  return clamped <= 0 ? maxIndex : clamped - 1;
}

export function getVisibleRangeLabel(
  current: number,
  totalItems: number,
  visibleCount: number
): string {
  if (totalItems <= 0) return '0 / 0';
  const safeVisible = Math.min(Math.max(1, visibleCount), totalItems);
  const start = clampSlideIndex(current, totalItems, safeVisible) + 1;
  const end = Math.min(totalItems, start + safeVisible - 1);

  if (start === end) {
    return `${start} / ${totalItems}`;
  }
  return `${start}–${end} of ${totalItems}`;
}
