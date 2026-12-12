import { LandingData, SiteContent } from '../types/content';

export const DEFAULT_HERO_ILLUSTRATION =
  '/assets/aistudio/Gemini_Generated_Image_qtp4ftqtp4ftqtp4_d0beb3f0.jpeg';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  id: 1,
  announcement: 'FREE Live Class • Sat, 19 Dec • 7 PM WAT — Seats are limited',
  badge: 'FREE LIVE CLASS',
  title: 'Is Your Safe Period Really Safe?',
  headline: 'Stop Guessing Your Safe Days. Learn How Your Cycle Really Works.',
  subheadline:
    'Join debbiekay.health live and learn how to track your cycle, know your fertile window, and make confident choices, whether you want to get pregnant or avoid pregnancy.',
  event_datetime: '2026-12-19T19:00:00+01:00',
  venue_text: 'Online',
  price_text: 'Free',
  about_text:
    "Many women rely on the 'safe period' and are still surprised by a pregnancy, or try for months without knowing their most fertile days. In this free live class, debbiekay.health explains in simple language how your menstrual cycle works, why calendar counting often fails, and how to read your body's signs so you can plan your family with confidence.",
  host_name: 'debbiekay.health',
  host_bio:
    "Women's health educator on TikTok helping women understand their menstrual cycle, fertility, pregnancy prevention, and motherhood in clear, everyday language.",
  host_followers: 'Growing community on TikTok',
  hero_image_url: '',
  host_image_url: '',
  video_url: '',
  final_headline: 'Ready to Finally Understand Your Body?',
  final_text:
    "Seats in the live class are limited. Join the WhatsApp group now so you don't miss the link.",
  ended_text:
    'This class has ended. Join the WhatsApp group for the replay and the next class.',
  footer_disclaimer:
    'This class is for educational purposes only and is not a substitute for professional medical advice.',
  ctas: {
    heroCta: {
      label: 'Click To Save Your Spot Now!',
      url: 'https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2',
    },
    stickyCta: {
      label: 'Click To Save Your Spot Now!',
      url: 'https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2',
    },
    finalCta: {
      label: 'Click To Save Your Spot Now!',
      url: 'https://chat.whatsapp.com/IRQj6iob3X8HAkmkHWBCmV?s=cl&p=a&iam=2',
    },
  },
  tiktok_url: 'https://www.tiktok.com/@debbiekay.health',
  sections_visible: {
    about: true,
    audience: true,
    outcomes: true,
    benefits: true,
    video: true,
    host: true,
    testimonials: true,
    faq: true,
  },
};

export const DEFAULT_CONTENT: LandingData = {
  siteContent: DEFAULT_SITE_CONTENT,
  audienceItems: [
    { id: 'default-aud-1', text: 'Married women trying to get pregnant', order_index: 0 },
    { id: 'default-aud-2', text: 'Women who want to avoid pregnancy naturally', order_index: 1 },
    {
      id: 'default-aud-3',
      text: 'Newly married or engaged women planning their family',
      order_index: 2,
    },
    { id: 'default-aud-4', text: 'Mothers spacing their next child', order_index: 3 },
    {
      id: 'default-aud-5',
      text: 'Women with irregular periods who are confused about their safe days',
      order_index: 4,
    },
    { id: 'default-aud-6', text: 'Any woman who wants to understand her body better', order_index: 5 },
  ],
  outcomes: [
    {
      id: 'default-out-1',
      text: 'What the "safe period" really is, and why it is not always safe',
      order_index: 0,
    },
    {
      id: 'default-out-2',
      text: 'How to calculate your ovulation and fertile window',
      order_index: 1,
    },
    {
      id: 'default-out-3',
      text: 'Signs of ovulation your body gives you every month',
      order_index: 2,
    },
    {
      id: 'default-out-4',
      text: 'How irregular periods affect your safe days',
      order_index: 3,
    },
    {
      id: 'default-out-5',
      text: 'Common myths about getting pregnant and avoiding pregnancy',
      order_index: 4,
    },
    {
      id: 'default-out-6',
      text: 'Natural ways to support your fertility',
      order_index: 5,
    },
    {
      id: 'default-out-7',
      text: 'When to see a doctor about your cycle or fertility',
      order_index: 6,
    },
    {
      id: 'default-out-8',
      text: 'Live Q&A: ask your own questions',
      order_index: 7,
    },
  ],
  benefits: [
    {
      id: 'default-ben-1',
      title: 'Know your body',
      description: 'Understand your cycle instead of guessing.',
      icon: 'Heart',
      order_index: 0,
    },
    {
      id: 'default-ben-2',
      title: 'Fewer surprises',
      description: 'Learn why the safe period fails and how to avoid unplanned pregnancy.',
      icon: 'ShieldCheck',
      order_index: 1,
    },
    {
      id: 'default-ben-3',
      title: 'Plan with confidence',
      description: 'Know your most fertile days if you are trying to conceive.',
      icon: 'CalendarCheck',
      order_index: 2,
    },
    {
      id: 'default-ben-4',
      title: 'Bust the myths',
      description: 'Separate facts from what aunties and the internet say.',
      icon: 'BookOpen',
      order_index: 3,
    },
    {
      id: 'default-ben-5',
      title: 'Ask freely',
      description: 'Get your questions answered in a safe, women-only space.',
      icon: 'MessageCircle',
      order_index: 4,
    },
    {
      id: 'default-ben-6',
      title: 'Free community',
      description: 'Stay connected in the WhatsApp group after the class.',
      icon: 'Users',
      order_index: 5,
    },
  ],
  testimonials: [
    {
      id: 'default-tes-1',
      name: 'Chidinma O., Lagos',
      text: 'Before joining Deborah’s masterclass, I used to count 14 days blindly from the day my period ended. The way she broke down ovulation signs and why calendar counting misleads so many women changed how my husband and I plan our family.',
      image_url: '',
      order_index: 0,
    },
    {
      id: 'default-tes-2',
      name: 'Aisha M., Abuja',
      text: 'My cycle varies between 27 and 34 days, so every app gave me different fertile dates. After the debbiekay.health session, I finally understood what mucus changes actually signal and stopped guessing my safe days.',
      image_url: '',
      order_index: 1,
    },
    {
      id: 'default-tes-3',
      name: 'Toluwalope A., Ibadan',
      text: 'I joined because my husband and I were trying to conceive after a year of frustration. Learning how to spot my real fertile window in plain, everyday explanations gave us clarity—and now we are expecting.',
      image_url: '',
      order_index: 2,
    },
    {
      id: 'default-tes-4',
      name: 'Ngozi E., Port Harcourt',
      text: 'What stood out most was the live Q&A. Every awkward question I was scared to ask in public was answered gently without judgement, and Deborah clearly explained when to book a hospital check instead of self-medicating.',
      image_url: '',
      order_index: 3,
    },
    {
      id: 'default-tes-5',
      name: 'Funke D., Lagos',
      text: 'As a new mum spacing my babies naturally, I thought breastfeeding alone meant I was protected. That class opened my eyes just in time. Every woman in her 20s and 30s needs this honest teaching.',
      image_url: '',
      order_index: 4,
    },
  ],
  faqs: [
    {
      id: 'default-faq-1',
      question: 'Is the class really free?',
      answer: 'Yes. The live class is 100% free. Join the WhatsApp group to get the link.',
      order_index: 0,
    },
    {
      id: 'default-faq-2',
      question: 'When is the class?',
      answer: 'Saturday, 19 December 2026 at 7:00 PM West Africa Time (Lagos).',
      order_index: 1,
    },
    {
      id: 'default-faq-3',
      question: 'How do I join?',
      answer:
        'Tap any "Join WhatsApp Group" button. The class link will be shared in the group before 7 PM.',
      order_index: 2,
    },
    {
      id: 'default-faq-4',
      question: 'Where will the class hold?',
      answer: 'Online. The platform and link will be shared in the WhatsApp group.',
      order_index: 3,
    },
    {
      id: 'default-faq-5',
      question: 'Will there be a recording?',
      answer:
        'Updates on replays will be shared in the WhatsApp group. Attend live to ask your questions.',
      order_index: 4,
    },
    {
      id: 'default-faq-6',
      question: 'I have irregular periods. Is this class for me?',
      answer: 'Yes. Irregular cycles are one of the topics covered.',
      order_index: 5,
    },
    {
      id: 'default-faq-7',
      question: 'Is this class for married women only?',
      answer: 'No. Any woman who wants to understand her cycle is welcome.',
      order_index: 6,
    },
    {
      id: 'default-faq-8',
      question: 'Can I ask private questions?',
      answer:
        'Yes. You can ask during the live Q&A, and the host will guide you on what to discuss with a doctor.',
      order_index: 7,
    },
    {
      id: 'default-faq-9',
      question: 'Does this replace seeing a doctor?',
      answer:
        'No. The class is for education. Please see a qualified health professional for medical advice, diagnosis or treatment.',
      order_index: 8,
    },
  ],
  source: 'default',
};
