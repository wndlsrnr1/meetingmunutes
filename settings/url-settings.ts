export const urlSettings = {
  // API 엔드포인트 베이스 URL (모든 API 호출에 사용)
  apiBaseUrl:
    (typeof import.meta !== "undefined" &&
      import.meta.env?.VITE_API_BASE_URL) ||
    "http://localhost:8080/api/v1",

  // 백엔드 도메인 (이미지 파일 등 정적 리소스 URL에 사용)
  backendDomain:
    (typeof import.meta !== "undefined" &&
      import.meta.env?.VITE_BACKEND_DOMAIN) ||
    "https://dev.weble.or.kr",
};
