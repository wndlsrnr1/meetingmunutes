import { useQuery } from "@tanstack/react-query";
import { getSTTResult } from "../../api/modules/stt";

/**
 * STT 결과 조회 query hook
 */
export const useSTTResult = (sessionId: number | null) => {
  return useQuery({
    queryKey: ["stt", "result", sessionId],
    queryFn: () => getSTTResult(sessionId!),
    enabled: !!sessionId,
  });
};
