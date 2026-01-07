import { useMutation } from "@tanstack/react-query";
import { convertSTT, STTResponse } from "../../api/modules/stt";

/**
 * STT 변환 실행 mutation hook
 *
 * 재시도 전략:
 * - 403/401 에러: 재시도 안 함 (권한 문제)
 * - Timeout 에러: 1회 재시도
 * - 기타 네트워크 에러: 1회 재시도
 */
export const useSTTConvert = () => {
  return useMutation<STTResponse, Error, number>({
    mutationFn: convertSTT,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;

      // 403/401 에러는 재시도 안 함 (권한 문제)
      if (status === 403 || status === 401) {
        console.error("⛔ 권한 에러 - 재시도 안 함");
        return false;
      }

      // 1회만 재시도
      if (failureCount >= 1) {
        console.error("⛔ 최대 재시도 횟수 초과");
        return false;
      }

      console.log(`🔄 재시도 ${failureCount + 1}/1...`);
      return true;
    },
    retryDelay: 2000, // 2초 후 재시도
  });
};
