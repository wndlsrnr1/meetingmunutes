import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import $axios from "../../api/controller";

/**
 * 프로필 조회
 */
export function useProfile() {
  return useQuery($axios.user.getProfile());
}

/**
 * 프로필 수정
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.user.updateProfile(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
    },
  });
}

/**
 * 사용 내역 조회
 */
export function useUsageHistory() {
  return useQuery($axios.user.getUsageHistory());
}

/**
 * 크레딧 이력 조회
 */
export function useCreditHistory() {
  return useQuery($axios.user.getCreditHistory());
}

/**
 * 크레딧 충전
 */
export function useChargeCredit() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.user.chargeCredit(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "credit"] });
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
    },
  });
}

/**
 * 프로필 이미지 업로드
 */
export function useUploadProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.user.uploadProfileImage(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
    },
  });
}

/**
 * 회원 탈퇴
 */
export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.user.deleteAccount(),
    onSuccess: () => {
      // 모든 사용자 관련 데이터 캐시 제거
      queryClient.clear();
    },
  });
}

/**
 * 비밀번호 변경
 */
export function useChangePassword() {
  return useMutation($axios.user.changePassword());
}
