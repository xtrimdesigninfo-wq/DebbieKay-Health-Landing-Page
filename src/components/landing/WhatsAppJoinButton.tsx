import { trackWhatsAppClick } from '../../utils/analytics';

interface WhatsAppJoinButtonProps {
  href: string;
  label: string;
  trackingId: string;
}

export function WhatsAppJoinButton({ href, label, trackingId }: WhatsAppJoinButtonProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppClick(trackingId)}
      className="cta-whatsapp-btn w-full sm:w-auto sm:min-w-[520px] max-w-full inline-flex items-center justify-center min-h-[64px] sm:min-h-[72px] px-6 sm:px-9 py-4 rounded-full text-white text-[18px] sm:text-[20px] font-bold text-center leading-snug transition-all duration-200 sm:whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span className="relative z-10">{label}</span>
    </a>
  );
}
