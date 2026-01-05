export const urlSettings = {
  apiBaseUrl: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || "http://localhost:8080/api/v1",
  backendDomain: (typeof import.meta !== 'undefined' && import.meta.env?.VITE_BACKEND_DOMAIN) || "https://dev.weble.or.kr",
};