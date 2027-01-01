// types/hero.types.ts

export interface HeroBadge {
  icon: string;
  text: string;
}

export interface HeroSection {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  badges: string; // JSON string in database
  cta_primary_text: string;
  cta_primary_link: string;
  cta_secondary_text: string;
  cta_secondary_link: string;
  shield_image: string;
  createdAt: string;
  updatedAt: string;
}

// Parsed hero section with badges as array
export interface ParsedHeroSection extends Omit<HeroSection, 'badges'> {
  badges: HeroBadge[];
}

export interface HeroSectionResponse {
  success: boolean;
  message: string;
  data: HeroSection;
}

export interface HeroSectionState {
  hero: ParsedHeroSection | null;
  loading: boolean;
  error: string | null;
  success: boolean;
  message: string | null;
}

// API Error response type
export interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}

// Form data type for updates
export interface HeroSectionFormData {
  title: string;
  subtitle: string;
  description: string;
  badges: HeroBadge[];
  cta_primary_text: string;
  cta_primary_link: string;
  cta_secondary_text: string;
  cta_secondary_link: string;
  shield_image: File | null;
  existing_shield_image?: string;
}

// Available icons for badges
export const AVAILABLE_ICONS = [
  { value: 'BadgeCheck', label: 'Badge Check', icon: 'BadgeCheck' },
  { value: 'Clock', label: 'Clock', icon: 'Clock' },
  { value: 'Award', label: 'Award', icon: 'Award' },
  { value: 'Shield', label: 'Shield', icon: 'Shield' },
  { value: 'Users', label: 'Users', icon: 'Users' },
  { value: 'Star', label: 'Star', icon: 'Star' },
  { value: 'Heart', label: 'Heart', icon: 'Heart' },
  { value: 'ThumbsUp', label: 'Thumbs Up', icon: 'ThumbsUp' },
  { value: 'Zap', label: 'Zap', icon: 'Zap' },
  { value: 'CheckCircle', label: 'Check Circle', icon: 'CheckCircle' },
];