export type UserRoleName =
  | 'CUSTOMER'
  | 'CREATIVE'
  | 'BUSINESS'
  | 'ORGANISER'
  | 'HOST'
  | 'AGENT'
  | 'FINANCE'
  | 'MODERATOR'
  | 'ADMIN';

export interface UserRole {
  id: string;
  role_name: UserRoleName;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  created_at: string;
}

export interface UserProfile {
  full_name: string;
  avatar_url?: string;
  bio?: string;
  country: string;
  city: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  phone_number?: string;
  is_verified: boolean;
  active_roles: UserRoleName[];
  roles: UserRole[];
  profile?: UserProfile;
}

export interface CreativeCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  is_active: boolean;
}

export interface PortfolioItem {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'AUDIO' | 'DOCUMENT';
  title: string;
  description: string;
  media_url: string;
  thumbnail_url?: string;
  is_featured: boolean;
  created_at: string;
}

export interface CreativeProfile {
  id: string;
  user_email: string;
  category?: CreativeCategory;
  stage_name: string;
  headline: string;
  biography: string;
  experience_level: string;
  skills: string[];
  hourly_rate: string;
  currency: string;
  location_city: string;
  is_available_for_hire: boolean;
  is_featured: boolean;
  portfolio_items: PortfolioItem[];
}

export interface CastingCall {
  id: string;
  posted_by_email?: string;
  title: string;
  description: string;
  category?: CreativeCategory;
  budget: string;
  currency: string;
  location: string;
  deadline: string;
  status: string;
  applications_count: number;
  created_at: string;
}

export interface BusinessProfile {
  id: string;
  owner_email: string;
  company_name: string;
  industry_category: string;
  description: string;
  website: string;
  logo_url?: string;
  is_verified: boolean;
  city: string;
  country: string;
  briefs_count: number;
}

export interface CollaborationBrief {
  id: string;
  business: string;
  business_name: string;
  business_logo?: string;
  title: string;
  description: string;
  target_category?: number;
  budget: string;
  currency: string;
  deadline: string;
  status: string;
  applications_count: number;
}

export interface Product {
  id: string;
  store: string;
  store_name: string;
  category_name?: string;
  title: string;
  sku: string;
  description: string;
  price: string;
  currency: string;
  stock_quantity: number;
  images: string[];
  is_published: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AccommodationProperty {
  id: string;
  host_email: string;
  name: string;
  property_type: string;
  description: string;
  address: string;
  city: string;
  country: string;
  amenities: string[];
  rules: string[];
  photos: string[];
  check_in_time: string;
  check_out_time: string;
  cancellation_policy: string;
  is_verified: boolean;
  room_units: RoomUnit[];
}

export interface RoomUnit {
  id: string;
  unit_name: string;
  capacity: number;
  base_rate_per_night: string;
  currency: string;
  total_quantity: number;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  description: string;
  due_date: string;
  status: string;
}

export interface Project {
  id: string;
  owner_email: string;
  title: string;
  summary: string;
  category: string;
  budget: string;
  currency: string;
  status: string;
  visibility: string;
  members_count: number;
  milestones: ProjectMilestone[];
}

export interface SeedingCampaign {
  id: string;
  project_title: string;
  title: string;
  pitch: string;
  intended_use_of_funds: string;
  funding_goal: string;
  amount_pledged: string;
  amount_verified: string;
  currency: string;
  deadline: string;
  status: string;
  participant_benefits_note: string;
  pledges_count: number;
  percent_funded: number;
}

export interface RewardTask {
  id: string;
  title: string;
  description: string;
  evidence_instructions: string;
  points_reward: number;
  is_active: boolean;
}

export interface PointsLedgerEntry {
  id: string;
  points: number;
  balance_after: number;
  source_type: string;
  description: string;
  reference_id: string;
  created_at: string;
}

export interface AdminStats {
  users: {
    total: number;
    verified: number;
  };
  ecosystem: {
    creatives: number;
    businesses: number;
    stores: number;
    products: number;
    projects: number;
    accommodations: number;
  };
  operations: {
    total_orders: number;
    confirmed_stays: number;
    pending_cash_verifications: number;
    pending_moderation_reports: number;
  };
  financials: {
    verified_revenue_usd: string;
    seeding_pledged_usd: string;
    seeding_verified_usd: string;
  };
}
