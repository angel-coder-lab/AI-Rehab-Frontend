// API Configuration
// In development, Next.js will proxy /api/* requests to the backend server
// In production, you can set NEXT_PUBLIC_API_URL to your production API URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const API_ENDPOINTS = {
  ESTIMATE: `${API_BASE_URL}/api/estimate`,
  ESTIMATE_FROM_ITEMS: `${API_BASE_URL}/api/estimate-from-items`,
  ANALYZE_PHOTOS: `${API_BASE_URL}/api/analyze-photos`,
  HEALTH: `${API_BASE_URL}/api/health`,
  COST_DATA: `${API_BASE_URL}/api/cost-data`,
} as const;
