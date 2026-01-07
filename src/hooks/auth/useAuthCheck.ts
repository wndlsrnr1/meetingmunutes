import { useQuery } from "@tanstack/react-query";
import auth from "../../api/modules/auth";

/**
 * 인증 상태를 확인하는 훅
 * /api/v1/users/me를 호출하여 인증 상태를 확인하고 자동으로 토큰 갱신
 *
 * @returns {
 *   isAuthenticated: boolean - 인증 여부
 *   isLoading: boolean - 로딩 상태
 *   checkAuth: () => Promise<boolean> - 수동 인증 체크 함수
 * }
 */
export function useAuthCheck() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["auth", "check"],
    queryFn: auth.checkAuth,
    staleTime: 5 * 60 * 1000, // 5분
    retry: false,
    enabled: false, // 수동으로만 호출
  });

  return {
    isAuthenticated: data ?? false,
    isLoading,
    checkAuth: async () => {
      const result = await refetch();
      return result.data ?? false;
    },
  };
}
