/**
 * Mock API Service
 * ─────────────────
 * Simulates async API calls with realistic latency.
 * Replace these implementations with real fetch() calls against your backend —
 * the return types and function signatures remain identical.
 */

import type {
  SignUpPayload,
  LoginPayload,
  OTPVerifyPayload,
  AuthResponse,
  Property,
  ApiResponse,
  PropertyFilters,
} from '../types';

// ── Utility ──────────────────────────────────────────────────────────────────

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ── Mock data ─────────────────────────────────────────────────────────────────

const MOCK_PROPERTIES: Property[] = [
  {
    id: 'prop-001',
    title: 'Downtown Dubai Mixed-Use Tower',
    type: 'mixed',
    status: 'active',
    location: { city: 'Dubai', country: 'UAE', region: 'Downtown' },
    description:
      'A landmark 42-floor mixed-use tower in Downtown Dubai combining Grade-A office space with premium retail. The property is 94% leased to blue-chip tenants under long-term contracts.',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
    financials: {
      targetYield: 7.8,
      minimumInvestment: 5_000,
      targetIRR: 14.2,
      holdPeriod: '5 years',
      totalFundingTarget: 28_000_000,
      fundedPercentage: 67,
    },
    tokenSymbol: 'DDMT',
    listedAt: '2024-11-01',
    tags: ['Grade-A Office', 'Retail', 'Core+'],
  },
  {
    id: 'prop-002',
    title: 'Abu Dhabi Logistics Hub',
    type: 'industrial',
    status: 'active',
    location: { city: 'Abu Dhabi', country: 'UAE', region: 'Industrial City' },
    description:
      'Modern last-mile logistics facility spanning 85,000 sqm, strategically located near Khalifa Port. Single-tenant lease to a global e-commerce operator through 2031.',
    imageUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80',
    financials: {
      targetYield: 8.5,
      minimumInvestment: 10_000,
      targetIRR: 12.8,
      holdPeriod: '7 years',
      totalFundingTarget: 45_000_000,
      fundedPercentage: 42,
    },
    tokenSymbol: 'ADLH',
    listedAt: '2024-12-15',
    tags: ['Logistics', 'Industrial', 'NNN Lease'],
  },
  {
    id: 'prop-003',
    title: 'DIFC Premium Office Portfolio',
    type: 'commercial',
    status: 'funded',
    location: { city: 'Dubai', country: 'UAE', region: 'DIFC' },
    description:
      "A curated portfolio of seven Grade-A office floors within the Dubai International Financial Centre, the region's premier business address.",
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80',
    financials: {
      targetYield: 6.9,
      minimumInvestment: 25_000,
      targetIRR: 11.5,
      holdPeriod: '5 years',
      totalFundingTarget: 62_000_000,
      fundedPercentage: 100,
    },
    tokenSymbol: 'DIFCP',
    listedAt: '2024-09-01',
    tags: ['Grade-A Office', 'DIFC', 'Fully Funded'],
  },
  {
    id: 'prop-004',
    title: 'Sharjah Residential Community',
    type: 'residential',
    status: 'coming_soon',
    location: { city: 'Sharjah', country: 'UAE', region: 'Al Majaz' },
    description:
      "A master-planned residential development of 320 units across six low-rise buildings. The project benefits from Sharjah's housing undersupply and strong rental demand.",
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
    financials: {
      targetYield: 9.2,
      minimumInvestment: 2_500,
      targetIRR: 16.0,
      holdPeriod: '4 years',
      totalFundingTarget: 18_500_000,
      fundedPercentage: 0,
    },
    tokenSymbol: 'SHRC',
    listedAt: '2025-02-01',
    tags: ['Residential', 'Value-Add', 'Coming Soon'],
  },
  {
    id: 'prop-005',
    title: 'Riyadh Grade-A Office Complex',
    type: 'commercial',
    status: 'active',
    location: { city: 'Riyadh', country: 'Saudi Arabia', region: 'King Abdullah Financial District' },
    description:
      'Three interconnected office towers in KAFD, Saudi Arabia\'s flagship financial district. Tenants include multinational banks and professional services firms.',
    imageUrl: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80',
    financials: {
      targetYield: 7.2,
      minimumInvestment: 15_000,
      targetIRR: 13.1,
      holdPeriod: '6 years',
      totalFundingTarget: 95_000_000,
      fundedPercentage: 31,
    },
    tokenSymbol: 'RGAO',
    listedAt: '2025-01-10',
    tags: ['Grade-A Office', 'KAFD', 'Vision 2030'],
  },
  {
    id: 'prop-006',
    title: 'Palm Jumeirah Serviced Residences',
    type: 'residential',
    status: 'active',
    location: { city: 'Dubai', country: 'UAE', region: 'Palm Jumeirah' },
    description:
      'Forty-eight luxury serviced apartments on Palm Jumeirah operated under a globally recognised hospitality brand. Benefits from Dubai\'s record tourism figures.',
    imageUrl: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&q=80',
    financials: {
      targetYield: 10.1,
      minimumInvestment: 5_000,
      targetIRR: 17.5,
      holdPeriod: '3 years',
      totalFundingTarget: 22_000_000,
      fundedPercentage: 78,
    },
    tokenSymbol: 'PJSR',
    listedAt: '2024-10-20',
    tags: ['Luxury', 'Hospitality', 'Short-Stay'],
  },
];

// ── Auth API ──────────────────────────────────────────────────────────────────

export async function signUp(payload: SignUpPayload): Promise<AuthResponse> {
  await delay(900);
  if (payload.email.includes('taken@')) {
    return { success: false, message: 'An account with this email already exists.' };
  }
  return {
    success: true,
    message: 'Account created. Please verify your email.',
  };
}

export async function verifyOTP(payload: OTPVerifyPayload): Promise<AuthResponse> {
  await delay(700);
  // Accept any 6-digit code for mock purposes; reject "000000" to simulate error
  if (payload.otp === '000000') {
    return { success: false, message: 'Invalid or expired verification code.' };
  }
  return {
    success: true,
    message: 'Email verified successfully.',
    token: 'mock-jwt-token-abc123',
    user: {
      id: 'usr-001',
      fullName: 'Investor User',
      email: payload.email,
      country: 'AE',
      investorType: 'individual',
      kycStatus: 'not_started',
      createdAt: new Date().toISOString(),
    },
  };
}

export async function resendOTP(email: string): Promise<{ success: boolean; message: string }> {
  await delay(500);
  console.info('[Mock API] Resent OTP to', email);
  return { success: true, message: 'A new verification code has been sent.' };
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  await delay(800);
  if (payload.password === 'wrong') {
    return { success: false, message: 'Incorrect email or password.' };
  }
  return {
    success: true,
    message: 'Login successful.',
    token: 'mock-jwt-token-xyz789',
    user: {
      id: 'usr-001',
      fullName: 'Akash Sharma',
      email: payload.email,
      country: 'AE',
      investorType: 'individual',
      kycStatus: 'not_started',
      createdAt: '2024-11-01T09:00:00Z',
    },
  };
}

// ── Property API ──────────────────────────────────────────────────────────────

export async function fetchProperties(
  filters?: Partial<PropertyFilters>
): Promise<ApiResponse<Property[]>> {
  await delay(600);

  let results = [...MOCK_PROPERTIES];

  if (filters) {
    if (filters.location) {
      const q = filters.location.toLowerCase();
      results = results.filter(
        p =>
          p.location.city.toLowerCase().includes(q) ||
          p.location.country.toLowerCase().includes(q) ||
          p.location.region.toLowerCase().includes(q)
      );
    }
    if (filters.type) {
      results = results.filter(p => p.type === filters.type);
    }
    if (filters.status) {
      results = results.filter(p => p.status === filters.status);
    }
    if (filters.minYield !== undefined) {
      results = results.filter(p => p.financials.targetYield >= filters.minYield!);
    }
    if (filters.maxYield !== undefined) {
      results = results.filter(p => p.financials.targetYield <= filters.maxYield!);
    }
    if (filters.minInvestment !== undefined) {
      results = results.filter(
        p => p.financials.minimumInvestment >= filters.minInvestment!
      );
    }
    if (filters.maxInvestment !== undefined) {
      results = results.filter(
        p => p.financials.minimumInvestment <= filters.maxInvestment!
      );
    }
  }

  return { success: true, data: results };
}

export async function fetchPropertyById(id: string): Promise<ApiResponse<Property | null>> {
  await delay(400);
  const property = MOCK_PROPERTIES.find(p => p.id === id) ?? null;
  return {
    success: property !== null,
    data: property,
    message: property ? undefined : 'Property not found.',
  };
}
