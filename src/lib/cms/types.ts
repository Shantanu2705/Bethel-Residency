export type PublishStatus = 'published' | 'draft' | 'unavailable' | 'archived';

export interface CmsRoom {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  detailedDescription: string;
  price: number;
  discountedPrice?: number | null;
  priceUnit: string;
  maxOccupancy: number;
  adults: number;
  children: number;
  bedType: string;
  roomSize: string;
  numberOfBeds: number;
  facilities: string[];
  amenities: string[];
  images: string[];
  videos: string[];
  featuredImage: string;
  availabilityStatus: 'available' | 'limited' | 'sold_out';
  featured: boolean;
  status: PublishStatus;
  displayOrder: number;
  discountStartDate?: string | null;
  discountEndDate?: string | null;
  weekdayPrice?: number | null;
  weekendPrice?: number | null;
  seasonalPrices?: Array<{
    label: string;
    startDate: string;
    endDate: string;
    price: number;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface CmsDiningCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  status: 'published' | 'draft';
}

export interface CmsDiningExperience {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  timings: string;
  price?: number | null;
  priceUnit?: string;
  images: string[];
  videos: string[];
  featuredImage: string;
  featured: boolean;
  available: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface CmsMenuItem {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string;
  price: number;
  discountedPrice?: number | null;
  priceUnit: string;
  dietaryTag?: 'veg' | 'non-veg' | 'vegan' | 'chef-special' | '';
  available: boolean;
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface CmsCelebration {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  discountedPrice?: number | null;
  pricingType: string;
  inclusions: string[];
  facilities: string[];
  capacity: string;
  images: string[];
  videos: string[];
  featuredImage: string;
  available: boolean;
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface CmsTravelPackage {
  id: string;
  title: string;
  slug: string;
  destination: string;
  distance: string;
  description: string;
  duration: string;
  price: number;
  discountedPrice?: number | null;
  pricingType: string;
  inclusions: string[];
  exclusions: string[];
  itinerary: string[];
  images: string[];
  videos: string[];
  featuredImage: string;
  available: boolean;
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface CmsGalleryItem {
  id: string;
  title: string;
  caption: string;
  description: string;
  mediaType: 'image' | 'video';
  url: string;
  storagePath?: string;
  thumbnailUrl?: string;
  category: 'rooms' | 'dining' | 'celebration' | 'travel' | 'wellness' | 'property' | 'general';
  linkedEntityId?: string;
  linkedEntityType?: 'room' | 'dining' | 'celebration' | 'travel' | '';
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
  createdAt?: string;
}

export interface CmsVideoItem {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  storagePath?: string;
  posterUrl: string;
  category: 'hero' | 'rooms' | 'dining' | 'celebration' | 'travel' | 'wellness' | 'general';
  linkedEntityId?: string;
  autoplay: boolean;
  loop: boolean;
  muted: boolean;
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
  createdAt?: string;
}

export interface CmsWebsiteContent {
  heroTagline: string;
  heroHeadlines: string[];
  heroDescription: string;
  heroImage: string;
  heroVideo: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaHref: string;
  welcomeHeading: string;
  welcomeHighlight: string;
  welcomeParagraph1: string;
  welcomeParagraph2: string;
  welcomeImage: string;
  aboutQuote: string;
  aboutHeading: string;
  aboutBody1: string;
  aboutBody2: string;
  aboutBody3: string;
  aboutImage: string;
  aboutMission: string;
  aboutVision: string;
  aboutPillars: Array<{ number: string; title: string; description: string }>;
  diningHeroTitle: string;
  diningHeroSubtitle: string;
  diningHeroImage: string;
  celebrateHeroTitle: string;
  celebrateHeroSubtitle: string;
  travelHeroTitle: string;
  travelHeroSubtitle: string;
  wellnessTitle: string;
  wellnessSubtitle: string;
  wellnessImage: string;
  wellnessBlocks: Array<{ title: string; description: string }>;
  diningPreviewTitle: string;
  diningPreviewDesc: string;
  diningPreviewImage: string;
  celebratePreviewTitle: string;
  celebratePreviewDesc: string;
  celebratePreviewImage: string;
  updatedAt?: string;
}

export interface CmsNavigationItem {
  id: string;
  label: string;
  href: string;
  isExternal: boolean;
  enabled: boolean;
  displayOrder: number;
  parentId?: string | null;
}

export interface CmsPricingRule {
  id: string;
  targetType: 'room' | 'dining' | 'menu' | 'celebration' | 'travel' | 'service';
  targetId: string;
  targetName: string;
  basePrice: number;
  discountedPrice?: number | null;
  discountStartDate?: string | null;
  discountEndDate?: string | null;
  weekdayPrice?: number | null;
  weekendPrice?: number | null;
  seasonalLabel?: string;
  seasonalPrice?: number | null;
  seasonalStartDate?: string | null;
  seasonalEndDate?: string | null;
  priceUnit: string;
  currency: string;
  enabled: boolean;
  updatedAt?: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'in_progress' | 'converted' | 'closed';

export interface CmsEnquiry {
  id: string;
  category: 'contact' | 'room' | 'dining' | 'celebration' | 'travel' | 'general';
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  relatedItemId?: string;
  relatedItemName?: string;
  checkIn?: string;
  checkOut?: string;
  preferredDate?: string;
  guests?: number;
  eventType?: string;
  destination?: string;
  message: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CmsTestimonial {
  id: string;
  guestName: string;
  location: string;
  stayOrService: string;
  rating: number;
  quote: string;
  featured: boolean;
  status: 'published' | 'draft';
  displayOrder: number;
}

export interface CmsSiteSettings {
  siteName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  contactEmail: string;
  contactPhone: string;
  addressLine1: string;
  addressLine2: string;
  addressLine3: string;
  mapEmbedUrl: string;
  currency: string;
  currencySymbol: string;
  taxRatePercent: number;
  tradeRegNo: string;
  msmeNo: string;
  gstNo: string;
  copyrightText: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink?: string;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    whatsapp?: string;
  };
  defaultSeoTitle: string;
  defaultSeoDescription: string;
  defaultOgImage: string;
  updatedAt?: string;
}

export interface CmsSeoEntry {
  id: string; // page key, e.g. 'home', 'about', 'stay', 'room:deluxe-room'
  pageLabel: string;
  path: string;
  seoTitle: string;
  metaDescription: string;
  focusKeywords: string;
  ogImage: string;
  canonicalUrl: string;
  updatedAt?: string;
}

export interface CmsAdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'super_admin' | 'editor';
  active: boolean;
  createdAt?: string;
}
