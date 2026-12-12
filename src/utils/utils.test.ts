import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCountdownParts,
  formatEventDateTime,
  toLagosDateTimeInput,
  fromLagosDateTimeInput,
} from './countdown';
import { buildIcsContent, buildGoogleCalendarUrl } from './calendar';
import { isValidHttpsUrl, sanitizeHttpsUrl, parseVideoEmbed } from './security';
import { calculateCyclePhases } from './cycleCalculator';
import {
  clampSlideIndex,
  getMaxSlideIndex,
  getVisibleRangeLabel,
  stepSlideIndex,
} from './testimonialSlider';
import {
  computePairMetrics,
  computePairTransforms,
  getAnchorScrollOffset,
} from './horizontalScrollPair';

test('getCountdownParts computes remaining days, hours, minutes, seconds accurately', () => {
  const target = '2026-12-19T19:00:00+01:00'; // 18:00:00Z
  const nowMs = Date.parse('2026-12-17T16:58:55Z'); // 2d 1h 1m 5s before
  const parts = getCountdownParts(target, nowMs);

  assert.equal(parts.isEnded, false);
  assert.equal(parts.days, 2);
  assert.equal(parts.hours, 1);
  assert.equal(parts.minutes, 1);
  assert.equal(parts.seconds, 5);
});

test('getCountdownParts marks event as ended once time passes', () => {
  const target = '2026-12-19T19:00:00+01:00';
  const afterMs = Date.parse('2026-12-19T19:00:01+01:00');
  const parts = getCountdownParts(target, afterMs);

  assert.equal(parts.isEnded, true);
  assert.equal(parts.days, 0);
  assert.equal(parts.hours, 0);
  assert.equal(parts.minutes, 0);
  assert.equal(parts.seconds, 0);
});

test('formatEventDateTime shows WAT and omits local conversion when visitor is in Africa/Lagos', () => {
  const res = formatEventDateTime('2026-12-19T19:00:00+01:00', 'Africa/Lagos');
  assert.match(res.watDate, /19 December 2026/);
  assert.equal(res.watTime, '7:00 PM WAT');
  assert.equal(res.differsFromWat, false);
  assert.equal(res.localTimeLabel, null);
});

test('formatEventDateTime converts to visitor local timezone when different from WAT', () => {
  const res = formatEventDateTime('2026-12-19T19:00:00+01:00', 'America/New_York');
  assert.equal(res.watTime, '7:00 PM WAT');
  assert.equal(res.differsFromWat, true);
  assert.ok(res.localTimeLabel);
  assert.match(res.localTimeLabel!, /1:00 PM/);
});

test('Lagos datetime input helpers round-trip cleanly with +01:00 offset', () => {
  const inputVal = toLagosDateTimeInput('2026-12-19T18:00:00.000Z');
  assert.equal(inputVal, '2026-12-19T19:00');
  const iso = fromLagosDateTimeInput(inputVal);
  assert.equal(iso, '2026-12-19T19:00:00+01:00');
});

test('buildIcsContent and buildGoogleCalendarUrl generate valid calendar data', () => {
  const ics = buildIcsContent({
    title: 'Is Your Safe Period Really Safe?',
    description: 'Free live class by debbiekay.health',
    startIso: '2026-12-19T19:00:00+01:00',
    location: 'Online (WhatsApp Group)',
  });

  assert.match(ics, /^BEGIN:VCALENDAR/);
  assert.match(ics, /DTSTART:20261219T180000Z/);
  assert.match(ics, /DTEND:20261219T193000Z/);
  assert.match(ics, /SUMMARY:Is Your Safe Period Really Safe\?/);

  const gcal = buildGoogleCalendarUrl({
    title: 'Is Your Safe Period Really Safe?',
    description: 'Free live class',
    startIso: '2026-12-19T19:00:00+01:00',
    location: 'Online',
  });
  assert.ok(gcal.startsWith('https://calendar.google.com/calendar/render?'));
  assert.match(gcal, /20261219T180000Z%2F20261219T193000Z/);
});

test('security utilities reject unsafe URLs and parse safe video URLs', () => {
  assert.equal(isValidHttpsUrl('https://chat.whatsapp.com/ABC123'), true);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl('http://example.com'), false);
  assert.equal(sanitizeHttpsUrl('data:text/html,<script>', 'https://fallback.com'), 'https://fallback.com');

  const yt = parseVideoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(yt.kind, 'youtube');
  assert.equal(yt.embedUrl, 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0');

  const tt = parseVideoEmbed('https://www.tiktok.com/@debbiekay.health/video/7123456789012345678');
  assert.equal(tt.kind, 'tiktok');
  assert.equal(tt.embedUrl, 'https://www.tiktok.com/embed/v2/7123456789012345678');

  const mp4 = parseVideoEmbed('https://abc.supabase.co/storage/v1/object/public/media/promo.mp4');
  assert.equal(mp4.kind, 'mp4');
});

test('calculateCyclePhases estimates fertile window, ovulation, and current phase accurately', () => {
  const res28 = calculateCyclePhases({
    lastPeriodStartIso: '2026-12-01',
    cycleLength: 28,
    periodLength: 5,
    todayIso: '2026-12-11', // Day 11 -> inside fertile window (Days 9..15)
  });

  assert.equal(res28.ovulationDay, 14);
  assert.equal(res28.ovulationDateIso, '2026-12-14');
  assert.equal(res28.fertileStartDay, 9);
  assert.equal(res28.fertileEndDay, 15);
  assert.equal(res28.fertileStartIso, '2026-12-09');
  assert.equal(res28.fertileEndIso, '2026-12-15');
  assert.equal(res28.nextPeriodIso, '2026-12-29');
  assert.equal(res28.currentCycleDay, 11);
  assert.equal(res28.currentPhase, 'fertile');
  assert.equal(res28.days.length, 28);
  assert.equal(res28.days.filter((d) => d.isToday).length, 1);

  const res32 = calculateCyclePhases({
    lastPeriodStartIso: '2026-12-01',
    cycleLength: 32,
    periodLength: 5,
    todayIso: '2026-12-19', // Day 19 -> peak ovulation day (32 - 14 = 18 -> 2026-12-18; Day 19 is fertile)
  });
  assert.equal(res32.ovulationDay, 18);
  assert.equal(res32.ovulationDateIso, '2026-12-18');
  assert.equal(res32.fertileStartDay, 13);
  assert.equal(res32.fertileEndDay, 19);
  assert.equal(res32.currentPhase, 'fertile');
});

test('testimonialSlider helpers compute max index, wrap-around steps, clamping, and range labels', () => {
  assert.equal(getMaxSlideIndex(5, 2), 3);
  assert.equal(getMaxSlideIndex(5, 1), 4);
  assert.equal(getMaxSlideIndex(1, 2), 0);

  assert.equal(clampSlideIndex(4, 5, 2), 3);
  assert.equal(clampSlideIndex(-2, 5, 1), 0);

  assert.equal(stepSlideIndex(0, -1, 5, 2), 3);
  assert.equal(stepSlideIndex(3, 1, 5, 2), 0);
  assert.equal(stepSlideIndex(1, 1, 5, 2), 2);
  assert.equal(stepSlideIndex(0, 1, 1, 1), 0);

  assert.equal(getVisibleRangeLabel(0, 5, 2), '1–2 of 5');
  assert.equal(getVisibleRangeLabel(3, 5, 2), '4–5 of 5');
  assert.equal(getVisibleRangeLabel(2, 5, 1), '3 / 5');
});

test('horizontalScrollPair completes Phase A vertical overflow before Phase B horizontal travel and Phase C', () => {
  const metrics = computePairMetrics({
    firstHeight: 1100,
    secondHeight: 1300,
    viewportWidth: 400,
    viewportHeight: 800,
  });

  // firstOverflow = 300, horizontalDistance = 400, secondOverflow = 500 -> totalScrollable = 1200, outerHeight = 2000
  assert.equal(metrics.firstOverflow, 300);
  assert.equal(metrics.horizontalDistance, 400);
  assert.equal(metrics.secondOverflow, 500);
  assert.equal(metrics.totalScrollable, 1200);
  assert.equal(metrics.outerHeight, 2000);

  // Phase A (scroll = 200): firstY scrolls vertically, zero horizontal movement
  const phaseALeft = computePairTransforms(200, metrics, 'left');
  assert.equal(phaseALeft.phase, 'A');
  assert.equal(phaseALeft.firstY, -200);
  assert.equal(phaseALeft.secondY, 0);
  assert.equal(phaseALeft.horizontalProgress, 0);
  assert.equal(phaseALeft.trackX, 0);

  // Phase A -> Right direction: starts shifted at -400
  const phaseARight = computePairTransforms(300, metrics, 'right');
  assert.equal(phaseARight.phase, 'A');
  assert.equal(phaseARight.firstY, -300);
  assert.equal(phaseARight.trackX, -400);

  // Phase B midpoint (scroll = 500 -> 50% horizontal)
  const phaseBLeft = computePairTransforms(500, metrics, 'left');
  assert.equal(phaseBLeft.phase, 'B');
  assert.equal(phaseBLeft.firstY, -300);
  assert.equal(phaseBLeft.secondY, 0);
  assert.equal(phaseBLeft.horizontalProgress, 0.5);
  assert.equal(phaseBLeft.trackX, -200);

  const phaseBRight = computePairTransforms(500, metrics, 'right');
  assert.equal(phaseBRight.trackX, -200);

  // Phase C (scroll = 950 -> 250px into second section overflow)
  const phaseCRight = computePairTransforms(950, metrics, 'right');
  assert.equal(phaseCRight.phase, 'C');
  assert.equal(phaseCRight.firstY, -300);
  assert.equal(phaseCRight.secondY, -250);
  assert.equal(phaseCRight.horizontalProgress, 1);
  assert.equal(phaseCRight.trackX, 0);
  assert.equal(phaseCRight.activePanelIndex, 1);

  assert.equal(getAnchorScrollOffset(metrics, 'first'), 0);
  assert.equal(getAnchorScrollOffset(metrics, 'second'), 700);
});
