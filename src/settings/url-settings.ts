export const urlSettings = {
  // API 엔드포인트 베이스 URL (모든 API 호출에 사용)
  apiBaseUrl:
    typeof import.meta !== "undefined" && import.meta.env.DEV
      ? "/api/v1" // 개발 환경: 프록시 경로 사용
      : "https://dev.weble.or.kr/api/v1", // 프로덕션: 하드코딩

  // 백엔드 도메인 (이미지 파일 등 정적 리소스 URL에 사용)
  backendDomain: "https://dev.weble.or.kr",
};