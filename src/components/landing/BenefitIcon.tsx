import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Heart,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';

export const BENEFIT_ICON_OPTIONS = [
  'Heart',
  'ShieldCheck',
  'CalendarCheck',
  'BookOpen',
  'MessageCircle',
  'Users',
  'Sparkles',
  'CheckCircle2',
  'Clock',
] as const;

interface BenefitIconProps {
  name: string;
  className?: string;
}

export function BenefitIcon({ name, className = 'w-6 h-6 text-[#C2185B]' }: BenefitIconProps) {
  switch (name) {
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} aria-hidden="true" />;
    case 'BookOpen':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'MessageCircle':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'Users':
      return <Users className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'CheckCircle2':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'Clock':
      return <Clock className={className} aria-hidden="true" />;
    case 'Heart':
    default:
      return <Heart className={className} aria-hidden="true" />;
  }
}
