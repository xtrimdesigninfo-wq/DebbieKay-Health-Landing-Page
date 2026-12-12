declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type CtaLocation = 'heroCta' | 'stickyCta' | 'finalCta' | 'outcomesCta';

export function trackWhatsAppClick(buttonName: CtaLocation | string): void {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', 'whatsapp_click', {
      button_name: buttonName,
    });
  }
}
