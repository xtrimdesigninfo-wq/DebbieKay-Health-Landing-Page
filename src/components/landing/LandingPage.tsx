import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Flower2,
  Globe,
  Heart,
  Moon,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { DEFAULT_HERO_ILLUSTRATION } from '../../data/defaultContent';
import { LandingData } from '../../types/content';
import { formatEventDateTime } from '../../utils/countdown';
import { parseVideoEmbed, sanitizeHttpsUrl } from '../../utils/security';
import { AddToCalendarMenu } from './AddToCalendarMenu';
import { BenefitIcon } from './BenefitIcon';
import { CountdownTimer } from './CountdownTimer';
import { HorizontalScrollPair } from './HorizontalScrollPair';
import { RevealSection } from './RevealSection';
import { TestimonialSlider } from './TestimonialSlider';
import { WhatsAppJoinButton } from './WhatsAppJoinButton';

interface LandingPageProps {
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

function renderHighlightedHeadline(headline: string) {
  const regex = /(Safe Days|Cycle)/gi;
  const parts = headline.split(regex);
  return parts.map((part, idx) => {
    if (part.toLowerCase() === 'safe days' || part.toLowerCase() === 'cycle') {
      return (
        <span key={idx} className="italic text-[#C2185B]">
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function LandingPage({ data }: LandingPageProps) {
  const { siteContent, audienceItems, outcomes, benefits, testimonials, faqs } = data;
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id ?? null);
  const [hostImgFailed, setHostImgFailed] = useState(false);

  const eventTiming = useMemo(
    () => formatEventDateTime(siteContent.event_datetime),
    [siteContent.event_datetime]
  );

  const heroCtaUrl = resolveWhatsAppUrl(siteContent.ctas.heroCta.url);
  const finalCtaUrl = resolveWhatsAppUrl(siteContent.ctas.finalCta.url);
  const primaryJoinLabel = resolveCtaLabel(siteContent.ctas.heroCta.label);
  const finalJoinLabel = resolveCtaLabel(siteContent.ctas.finalCta.label);

  const tiktokUrl = sanitizeHttpsUrl(
    siteContent.tiktok_url,
    'https://www.tiktok.com/@debbiekay.health'
  );

  const hostImageSrc =
    !hostImgFailed && sanitizeHttpsUrl(siteContent.host_image_url)
      ? sanitizeHttpsUrl(siteContent.host_image_url)
      : DEFAULT_HERO_ILLUSTRATION;

  const parsedVideo = useMemo(
    () => parseVideoEmbed(siteContent.video_url),
    [siteContent.video_url]
  );

  const visible = siteContent.sections_visible;

  return (
    <div className="min-h-screen bg-[#FFF1F5] text-[#3D1A2E] flex flex-col">
      {/* 1. Sticky Announcement Bar (Centered text only, no button) */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#880E4F] via-[#AD1457] to-[#C2185B] text-white border-b border-white/15 shadow-[0_4px_18px_-4px_rgba(136,14,79,0.3)]">
        <div className="max-w-[1140px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-center text-center">
          <p className="text-[11px] sm:text-sm font-medium text-white leading-snug tracking-wide">
            {siteContent.announcement}
          </p>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. Hero Section (Soft Blush #FFF1F5) */}
        <section className="relative overflow-hidden pt-7 pb-14 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-20 bg-[#FFF1F5]">
          {/* Subtle Feminine Blurred Gradient Blobs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#F8BBD0]/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-12 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#E1BEE7]/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[#D4A373]/15 blur-3xl"
          />

          <div className="relative max-w-[1140px] mx-auto px-4 sm:px-6">
            <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
              {siteContent.badge && (
                <p className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#FCE4EC] border border-[#F8BBD0] text-[#9D174B] text-xs font-semibold tracking-wider uppercase">
                  <Flower2 className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
                  <span>{siteContent.badge}</span>
                </p>
              )}

              <p className="mt-4 text-base sm:text-lg font-semibold text-[#C2185B]">
                {siteContent.title}
              </p>

              <h1 className="font-display mt-2 text-[clamp(2.1rem,5vw,3.4rem)] font-bold tracking-tight text-[#3D1A2E] leading-[1.15] text-balance">
                {renderHighlightedHeadline(siteContent.headline)}
              </h1>

              <p className="mt-4 text-base sm:text-lg text-[#5E364D] leading-[1.65] max-w-[60ch] mx-auto">
                {siteContent.subheadline}
              </p>

              {/* Event Details Card: Clean 2x2 grid on desktop; DATE, TIME stacked above side-by-side WHERE & PRICE on mobile */}
              <div className="mt-6 w-full max-w-3xl mx-auto rounded-[24px] bg-white border border-[#F8BBD0] shadow-[0_12px_32px_-8px_rgba(194,24,91,0.14)] overflow-hidden">
                <div className="grid grid-cols-2">
                  {/* Cell 1: DATE */}
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-3.5 px-4 py-3.5 sm:px-6 sm:py-5 text-left border-b border-[#F8BBD0]/65 sm:border-r">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-[#7A4B63]">
                        DATE
                      </div>
                      <div className="mt-0.5 text-[15px] sm:text-base font-bold text-[#3D1A2E] leading-snug">
                        {eventTiming.watDate}
                      </div>
                    </div>
                  </div>

                  {/* Cell 2: TIME */}
                  <div className="col-span-2 sm:col-span-1 flex items-center gap-3.5 px-4 py-3.5 sm:px-6 sm:py-5 text-left border-b border-[#F8BBD0]/65">
                    <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-[#7A4B63]">
                        TIME
                      </div>
                      <div className="mt-0.5 text-[15px] sm:text-base font-bold text-[#3D1A2E] leading-snug">
                        {eventTiming.watTime}
                      </div>
                      {eventTiming.differsFromWat && eventTiming.localTimeLabel && (
                        <div className="text-xs text-[#5E364D] mt-0.5 leading-snug">
                          Your local time: {eventTiming.localTimeLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cell 3: WHERE */}
                  <div className="col-span-1 flex items-center gap-2.5 sm:gap-3.5 px-3.5 py-3.5 sm:px-6 sm:py-5 text-left border-r border-[#F8BBD0]/65">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FDF3E7] text-[#B57B45] flex items-center justify-center shrink-0">
                      <Globe className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-[#7A4B63]">
                        WHERE
                      </div>
                      <div className="mt-0.5 text-[15px] sm:text-base font-bold text-[#3D1A2E] leading-snug">
                        {siteContent.venue_text}
                      </div>
                    </div>
                  </div>

                  {/* Cell 4: PRICE */}
                  <div className="col-span-1 flex items-center gap-2.5 sm:gap-3.5 px-3.5 py-3.5 sm:px-6 sm:py-5 text-left">
                    <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#FCE4EC] text-[#C2185B] flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold tracking-wider uppercase text-[#7A4B63]">
                        PRICE
                      </div>
                      <div className="mt-0.5 text-[15px] sm:text-base font-bold text-[#C2185B] leading-snug">
                        {siteContent.price_text}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Countdown */}
              <div className="mt-6 w-full flex justify-center">
                <CountdownTimer
                  targetIso={siteContent.event_datetime}
                  endedText={siteContent.ended_text}
                  variant="light"
                />
              </div>

              {/* Primary & Secondary Actions */}
              <div className="mt-6 w-full flex flex-col items-center justify-center gap-3.5">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="heroCta"
                />

                <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3">
                  <AddToCalendarMenu
                    title={siteContent.title}
                    description={siteContent.subheadline}
                    startIso={siteContent.event_datetime}
                    venue={siteContent.venue_text}
                  />

                  <Link
                    to="/cycle-phase-calculator"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-full text-sm font-medium text-[#C2185B] bg-white border border-[#C2185B]/45 hover:bg-[#FFF5F7] hover:border-[#C2185B] hover:-translate-y-0.5 shadow-[0_6px_18px_-6px_rgba(194,24,91,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B] transition-all duration-200 whitespace-nowrap shrink-0"
                  >
                    <CalendarHeart className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Cycle Phase Calculator</span>
                  </Link>
                </div>
              </div>

              <p className="mt-5 text-sm text-[#5E364D] font-medium text-center">
                Join thousands of women learning from debbiekay.health on TikTok
              </p>
            </div>
          </div>
        </section>

        {/* 3 & 4. Horizontal Pair 1: Why This Class Matters -> Who This Class Is For */}
        {(() => {
          const showAbout = visible.about && Boolean(siteContent.about_text);
          const showAudience = visible.audience && audienceItems.length > 0;

          const aboutContent = (
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 w-full">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center justify-center gap-2.5">
                  <Flower2 className="w-5 h-5 text-[#F5D0A9] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    Why This Class Matters
                  </h2>
                </div>
                <div
                  aria-hidden="true"
                  className="mx-auto mt-3 w-12 h-0.5 rounded-full bg-[#F5D0A9]/75"
                />
                <p className="mt-6 text-base sm:text-lg text-[#FCE7F3] leading-[1.75]">
                  {siteContent.about_text}
                </p>

                <div className="mt-9 flex justify-center">
                  <WhatsAppJoinButton
                    href={heroCtaUrl}
                    label={primaryJoinLabel}
                    trackingId="aboutCta"
                  />
                </div>
              </div>
            </div>
          );

          const audienceContent = (
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 w-full">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#C2185B] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3D1A2E]">
                    Who This Class Is For
                  </h2>
                </div>
                <p className="mt-2.5 text-base text-[#5E364D]">
                  This live session is designed for women at every stage of planning or learning
                  about their cycle.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {audienceItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[22px] bg-white border border-[#F3D9B8] p-5 sm:p-6 shadow-[0_8px_24px_-6px_rgba(181,123,69,0.1)] flex items-start gap-3.5"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-[#C2185B] mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <p className="text-base font-medium text-[#3D1A2E] leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="audienceCta"
                />
              </div>
            </div>
          );

          if (showAbout && showAudience) {
            return (
              <HorizontalScrollPair
                pairId="about-audience"
                direction="left"
                firstPanel={{
                  id: 'about',
                  label: 'Why This Class Matters',
                  bgClassName: 'bg-[#3B0A2A] text-white',
                  theme: 'dark',
                  content: aboutContent,
                }}
                secondPanel={{
                  id: 'audience',
                  label: 'Who This Class Is For',
                  bgClassName: 'bg-[#FFF8EE] text-[#3D1A2E]',
                  theme: 'light',
                  content: audienceContent,
                }}
              />
            );
          }

          return (
            <>
              {showAbout && (
                <RevealSection id="about" className="py-14 sm:py-20 bg-[#3B0A2A] text-white">
                  {aboutContent}
                </RevealSection>
              )}
              {showAudience && (
                <RevealSection id="audience" className="py-14 sm:py-20 bg-[#FFF8EE] text-[#3D1A2E]">
                  {audienceContent}
                </RevealSection>
              )}
            </>
          );
        })()}

        {/* 5. What You Will Learn (Rich Berry/Rose Gradient #9D174D to #BE185D - Dark) */}
        {visible.outcomes && outcomes.length > 0 && (
          <RevealSection id="outcomes" className="py-14 sm:py-20 bg-gradient-to-br from-[#9D174D] via-[#AD1457] to-[#BE185D] text-white">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
              <div className="max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center gap-2.5">
                    <Moon className="w-5 h-5 text-[#FDE68A] shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                      What You Will Learn
                    </h2>
                  </div>
                  <p className="mt-2.5 text-base text-[#FCE7F3]">
                    Clear, practical lessons you can use right away.
                  </p>
                </div>

                <ol className="mt-8 space-y-3.5">
                  {outcomes.map((item, idx) => (
                    <li
                      key={item.id}
                      className="rounded-[22px] bg-white/12 backdrop-blur-sm border border-white/25 p-4 sm:p-5 flex items-start gap-4 shadow-[0_10px_28px_-8px_rgba(31,7,22,0.28)]"
                    >
                      <span
                        aria-hidden="true"
                        className="w-9 h-9 rounded-full bg-white/20 border border-white/35 text-white font-bold text-sm tabular-nums flex items-center justify-center shrink-0"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-base font-medium text-white leading-relaxed pt-1">
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="mt-10 flex justify-center">
                  <WhatsAppJoinButton
                    href={heroCtaUrl}
                    label={primaryJoinLabel}
                    trackingId="outcomesCta"
                  />
                </div>
              </div>
            </div>
          </RevealSection>
        )}

        {/* 6 & 7. Horizontal Pair 2: Why Join This Live Class -> Meet Your Host (Opposite Slide Direction) */}
        {(() => {
          const showBenefits = visible.benefits && benefits.length > 0;
          const showHost = visible.host;

          const benefitsContent = (
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 w-full">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <Flower2 className="w-5 h-5 text-[#9D174D] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3D1A2E]">
                    Why Join This Live Class
                  </h2>
                </div>
                <p className="mt-2.5 text-base text-[#5B436E]">
                  Real education in a supportive environment, with zero pressure or jargon.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {benefits.map((benefit) => (
                  <div
                    key={benefit.id}
                    className="rounded-[22px] bg-white border border-[#E2D4FA] p-6 shadow-[0_8px_24px_-6px_rgba(109,40,217,0.08)]"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#F3E8FF] border border-[#E2D4FA] flex items-center justify-center">
                      <BenefitIcon name={benefit.icon} className="w-5 h-5 text-[#9D174D]" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[#3D1A2E]">{benefit.title}</h3>
                    <p className="mt-2 text-base text-[#5B436E] leading-relaxed">
                      {benefit.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-10 flex justify-center">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="benefitsCta"
                />
              </div>
            </div>
          );

          const hostContent = (
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6 w-full">
              <div className="rounded-[24px] bg-white/10 backdrop-blur-sm border border-white/20 p-6 sm:p-10 shadow-[0_14px_34px_-8px_rgba(31,7,22,0.45)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-5">
                  <div className="rounded-[20px] overflow-hidden bg-white/10 border border-white/20 aspect-[4/5] max-w-[360px] mx-auto md:max-w-none">
                    <picture className="block w-full h-full">
                      {hostImageSrc === DEFAULT_HERO_ILLUSTRATION && (
                        <source
                          type="image/webp"
                          srcSet="/assets/aistudio/host-480w.webp 480w, /assets/aistudio/host-960w.webp 765w"
                          sizes="(min-width: 768px) 425px, calc(100vw - 64px)"
                        />
                      )}
                      <img
                        src={hostImageSrc}
                        alt={`Deborah Kayode (${siteContent.host_name})`}
                        width={765}
                        height={1360}
                        loading="eager"
                        decoding="async"
                        fetchPriority="low"
                        referrerPolicy="no-referrer"
                        onError={() => setHostImgFailed(true)}
                        className="w-full h-full object-cover object-top"
                      />
                    </picture>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5D0A9]">
                    <Flower2 className="w-4 h-4 text-[#F5D0A9]" aria-hidden="true" />
                    <span>Meet Your Host</span>
                  </p>
                  <h2 className="font-display mt-1.5 text-2xl sm:text-3xl font-bold text-white">
                    Deborah Kayode
                  </h2>
                  <p className="mt-0.5 text-base sm:text-lg font-semibold text-[#F5D0A9]">
                    {siteContent.host_name}
                  </p>
                  {siteContent.host_followers && (
                    <p className="mt-1 text-sm font-medium text-[#F9A8D4]">
                      {siteContent.host_followers}
                    </p>
                  )}
                  <p className="mt-4 text-base text-[#FCE7F3] leading-[1.75]">
                    {siteContent.host_bio}
                  </p>
                  <div className="mt-6 flex justify-center md:justify-start">
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto max-w-full inline-flex items-center justify-center gap-2 min-h-[48px] px-4 sm:px-6 py-3 rounded-full bg-white/15 border border-white/35 hover:bg-white/25 hover:border-white/60 hover:-translate-y-0.5 text-white text-[13px] sm:text-base font-semibold text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Follow debbiekay.health on TikTok</span>
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-10 flex justify-center">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="hostCta"
                />
              </div>
            </div>
          );

          if (showBenefits && showHost) {
            return (
              <HorizontalScrollPair
                pairId="benefits-host"
                direction="right"
                firstPanel={{
                  id: 'benefits',
                  label: 'Why Join This Live Class',
                  bgClassName: 'bg-[#F3EEFF] text-[#3D1A2E]',
                  theme: 'light',
                  content: benefitsContent,
                }}
                secondPanel={{
                  id: 'host',
                  label: 'Meet Your Host',
                  bgClassName: 'bg-[#4A1035] text-white',
                  theme: 'dark',
                  content: hostContent,
                }}
              />
            );
          }

          return (
            <>
              {showBenefits && (
                <RevealSection id="benefits" className="py-14 sm:py-20 bg-[#F3EEFF] text-[#3D1A2E]">
                  {benefitsContent}
                </RevealSection>
              )}
              {showHost && (
                <RevealSection id="host" className="py-14 sm:py-20 bg-[#4A1035] text-white">
                  {hostContent}
                </RevealSection>
              )}
            </>
          );
        })()}

        {/* 8. Optional Promo Video (Deep Plum #3B0A2A - Dark, shown only if video URL set) */}
        {visible.video && parsedVideo.kind !== 'none' && parsedVideo.embedUrl && (
          <RevealSection id="video" className="py-14 sm:py-16 bg-[#3B0A2A] text-white">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
              <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#F5D0A9] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center">
                    A Quick Word Before We Meet Live
                  </h2>
                </div>
                <div className="mt-6 rounded-[24px] overflow-hidden bg-black/40 border border-white/20 shadow-[0_12px_32px_-6px_rgba(0,0,0,0.45)] aspect-video">
                  {parsedVideo.kind === 'mp4' ? (
                    <video
                      src={parsedVideo.embedUrl}
                      controls
                      preload="metadata"
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      src={parsedVideo.embedUrl}
                      title="Class preview video"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  )}
                </div>

                <div className="mt-9 flex justify-center">
                  <WhatsAppJoinButton
                    href={heroCtaUrl}
                    label={primaryJoinLabel}
                    trackingId="videoCta"
                  />
                </div>
              </div>
            </div>
          </RevealSection>
        )}

        {/* 9. What Women Are Saying (Warm Cream #FFF8EE - Light, hidden when 0 testimonials) */}
        {visible.testimonials && testimonials.length > 0 && (
          <RevealSection className="py-14 sm:py-20 bg-[#FFF8EE] text-[#3D1A2E]">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#C2185B] shrink-0" aria-hidden="true" />
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3D1A2E]">
                    What Women Are Saying
                  </h2>
                </div>
                <p className="mt-2.5 text-base text-[#5E364D]">
                  Real feedback from women who attended previous debbiekay.health masterclasses.
                </p>
              </div>

              <TestimonialSlider testimonials={testimonials} />

              <div className="mt-10 flex justify-center">
                <WhatsAppJoinButton
                  href={heroCtaUrl}
                  label={primaryJoinLabel}
                  trackingId="testimonialsCta"
                />
              </div>
            </div>
          </RevealSection>
        )}

        {/* 10. FAQ Accordion (Crisp White #FFFFFF - Light) */}
        {visible.faq && faqs.length > 0 && (
          <RevealSection className="py-14 sm:py-20 bg-[#FFFFFF] text-[#3D1A2E]">
            <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
              <div className="max-w-3xl mx-auto">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center gap-2.5">
                    <Moon className="w-5 h-5 text-[#B57B45] shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3D1A2E]">
                      Frequently Asked Questions
                    </h2>
                  </div>
                  <p className="mt-2.5 text-base text-[#5E364D]">
                    Everything you need to know before joining the WhatsApp group.
                  </p>
                </div>

                <div className="mt-8 space-y-3">
                  {faqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div
                        key={faq.id}
                        className="rounded-[20px] border border-[#F8BBD0] bg-[#FFF9FB]/70 shadow-[0_6px_20px_-6px_rgba(194,24,91,0.08)] overflow-hidden"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FFF1F5] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C2185B] transition-colors cursor-pointer"
                        >
                          <span className="text-base font-semibold text-[#3D1A2E]">
                            {faq.question}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 text-[#C2185B] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-5 pt-2.5 text-base text-[#5E364D] leading-relaxed border-t border-[#F8BBD0]/55 bg-white">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-10 flex justify-center">
                  <WhatsAppJoinButton
                    href={heroCtaUrl}
                    label={primaryJoinLabel}
                    trackingId="faqCta"
                  />
                </div>
              </div>
            </div>
          </RevealSection>
        )}

        {/* 11. Final CTA Section (Deep Plum-to-Berry Gradient - Dark) */}
        <section className="relative overflow-hidden py-16 sm:py-22 bg-gradient-to-br from-[#3B0A2A] via-[#6B1045] to-[#9D174D] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F8BBD0]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#E1BEE7]/15 blur-3xl"
          />

          <div className="relative max-w-[1140px] mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mx-auto text-center flex flex-col items-center">
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight text-balance">
                {siteContent.final_headline}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-[#FCE7F3] leading-relaxed">
                {siteContent.final_text}
              </p>

              <div className="mt-7 w-full flex justify-center">
                <CountdownTimer
                  targetIso={siteContent.event_datetime}
                  endedText={siteContent.ended_text}
                  variant="dark"
                />
              </div>

              <div className="mt-9 w-full flex justify-center">
                <WhatsAppJoinButton
                  href={finalCtaUrl}
                  label={finalJoinLabel}
                  trackingId="finalCta"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Footer (Near-Black Plum #1F0716) */}
      <footer className="bg-[#1F0716] border-t border-white/10 py-10 text-white">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-white font-semibold">
            <span>debbiekay.health</span>
            <span aria-hidden="true" className="text-[#F5D0A9]">
              ·
            </span>
            <Link
              to="/cycle-phase-calculator"
              className="text-[#FCE7F3] hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Cycle Phase Calculator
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
            <span>{siteContent.footer_disclaimer}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
