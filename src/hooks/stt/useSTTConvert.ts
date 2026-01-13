import { useMutation } from "@tanstack/react-query";
import { convertSTT, STTResponse } from "../../api/modules/stt";

/**
 * 업로드된 오디오 세션에 대해 STT 변환을 요청하는 React Query Mutation Hook입니다.
 *
 * 이 훅은 `convertSTT` API 함수를 래핑하며, 네트워크 오류 시 제한적인 재시도 로직을 포함합니다.
 *
 * Retry Strategy:
 *   - 401/403 (인증/권한) 에러: 재시도하지 않음.
 *   - 그 외 에러: 최대 1회 재시도 (2초 지연).
 *
 * Returns:
 *   UseMutationResult 객체. `mutate` 함수는 sessionId(number)를 인자로 받습니다.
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
