// ─── Auth ────────────────────────────────────────────────────────────────────

export interface SignUpPayload {
  fullName: string;
  email: string;
  password: string;
  country: string;
  investorType: 'individual' | 'institutional';
  agreedToTerms: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface OTPVerifyPayload {
  email: string;
  otp: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: UserProfile;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  country: string;
  investorType: 'individual' | 'institutional';
  kycStatus: 'not_started' | 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// ─── Property ────────────────────────────────────────────────────────────────

export type PropertyType = 'residential' | 'commercial' | 'mixed' | 'industrial';
export type PropertyStatus = 'active' | 'funded' | 'coming_soon' | 'closed';

export interface PropertyLocation {
  city: string;
  country: string;
  region: string;
}

export interface FinancialHighlights {
  targetYield: number;           // % annual
  minimumInvestment: number;     // USD
  targetIRR: number;             // %
  holdPeriod: string;            // e.g. "5 years"
  totalFundingTarget: number;    // USD
  fundedPercentage: number;      // 0–100
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  status: PropertyStatus;
  location: PropertyLocation;
  description: string;
  imageUrl: string;
  financials: FinancialHighlights;
  tokenSymbol: string;
  listedAt: string;
  tags: string[];
}

// ─── Filters ─────────────────────────────────────────────────────────────────

export interface PropertyFilters {
  location: string;
  type: PropertyType | '';
  minYield: number;
  maxYield: number;
  minInvestment: number;
  maxInvestment: number;
  status: PropertyStatus | '';
}

export const DEFAULT_FILTERS: PropertyFilters = {
  location: '',
  type: '',
  minYield: 0,
  maxYield: 20,
  minInvestment: 0,
  maxInvestment: 10_000_000,
  status: '',
};

// ─── API response wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
