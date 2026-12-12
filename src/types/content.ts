export interface CtaButton {
  label: string;
  url: string;
}

export interface SiteCtas {
  heroCta: CtaButton;
  stickyCta: CtaButton;
  finalCta: CtaButton;
}

export interface SectionsVisible {
  about: boolean;
  audience: boolean;
  outcomes: boolean;
  benefits: boolean;
  video: boolean;
  host: boolean;
  testimonials: boolean;
  faq: boolean;
}

export interface SiteContent {
  id: number;
  announcement: string;
  badge: string;
  title: string;
  headline: string;
  subheadline: string;
  event_datetime: string;
  venue_text: string;
  price_text: string;
  about_text: string;
  host_name: string;
  host_bio: string;
  host_followers: string;
  hero_image_url: string;
  host_image_url: string;
  video_url: string;
  final_headline: string;
  final_text: string;
  ended_text: string;
  footer_disclaimer: string;
  ctas: SiteCtas;
  tiktok_url: string;
  sections_visible: SectionsVisible;
  updated_at?: string;
}

export interface AudienceItem {
  id: string;
  text: string;
  order_index: number;
}

export interface OutcomeItem {
  id: string;
  text: string;
  order_index: number;
}

export interface BenefitItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  order_index: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  text: string;
  image_url: string;
  order_index: number;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order_index: number;
}

export interface LandingData {
  siteContent: SiteContent;
  audienceItems: AudienceItem[];
  outcomes: OutcomeItem[];
  benefits: BenefitItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  source: 'supabase' | 'default';
}
