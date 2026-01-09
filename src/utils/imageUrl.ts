/**
 * 백엔드에서 받은 이미지 경로를 완전한 URL로 변환
 * @param path 백엔드에서 받은 경로 (예: "/media/logos/logo.png" 또는 "https://...")
 * @returns 완전한 이미지 URL
 */
export function getFullImageUrl(path: string | undefined | null): string {
  // path가 없으면 빈 문자열 반환
  if (!path) return "";

  // 유효하지 않은 URL 스킴 필터링 (figma:, file:, 등)
  const invalidSchemes = ["figma:", "file:", "ftp:", "javascript:"];
  const lowerPath = path.toLowerCase();
  for (const scheme of invalidSchemes) {
    if (lowerPath.startsWith(scheme)) {
      return "";
    }
  }

  // data URL이면 그대로 반환 (FileReader로 생성된 미리보기)
  if (path.startsWith("data:")) {
    return path;
  }

  // 이미 완전한 URL이면 그대로 반환
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // 백엔드 도메인
  const BACKEND_DOMAIN =
    import.meta.env.VITE_BACKEND_DOMAIN || "https://dev.weble.or.kr";

  // 상대 경로면 도메인 붙여서 반환
  // path가 /로 시작하지 않으면 /를 추가
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${BACKEND_DOMAIN}${normalizedPath}`;
}

/**
 * 여러 이미지 경로를 배치로 변환
 * @param paths 이미지 경로 배열
 * @returns 완전한 URL 배열
 */
export function getFullImageUrls(
  paths: (string | undefined | null)[]
): string[] {
  return paths.map(getFullImageUrl).filter(Boolean);
}
