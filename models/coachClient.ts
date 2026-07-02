export interface ProgramSummaryDto {
  id: string;
  title: string;
  image: string;
  rating: number;
  downloads: number;
  duration: string;
  level: string;
  daysPerWeek: number;
  isPremium: boolean;
  price?: number;
}

export interface CoachSummaryDto {
  id: string;
  name: string;
  specialties: string;
  verified: boolean;
  image: string;
}

export interface StatsDto {
  workoutsCount: number;
  followersCount: number;
  followingCount: number;
}

export interface SocialLinksDto {
  youtubeUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export interface CoachProfileDto {
  id: string;
  name: string;
  avatar: string;
  isSubscriber: boolean;
  isVerified: boolean;
  stats: StatsDto;
  socialLinks: SocialLinksDto;
  programs: ProgramSummaryDto[];
}
