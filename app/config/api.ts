// API Configuration
// In development, Next.js will proxy /api/* requests to the backend server
// In production, you can set NEXT_PUBLIC_API_URL to your production API URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const API_ENDPOINTS = {
  ESTIMATE: `${API_BASE_URL}/api/estimate`,
  ESTIMATE_ADVANCED: `${API_BASE_URL}/api/estimate-advanced`,
  ESTIMATE_FROM_ITEMS: `${API_BASE_URL}/api/estimate-from-items`,
  ANALYZE_PHOTOS: `${API_BASE_URL}/api/analyze-photos`,
  MATERIALS: `${API_BASE_URL}/api/materials`,
  HEALTH: `${API_BASE_URL}/api/health`,
  COST_DATA: `${API_BASE_URL}/api/cost-data`,
  PROJECTS: `${API_BASE_URL}/api/projects`,
  PROJECT: (id: string) => `${API_BASE_URL}/api/projects/${id}`,
} as const;
