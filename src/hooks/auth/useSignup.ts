import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import $axios from "../../api/controller";
import axiosInstance from "../../api/axiosInstance";
import { useAppDispatch } from "../../store/hooks";
import { setUser } from "../../store/slices/userSlice";
import { alert } from "../../utils/alertService";
import auth from "../../api/modules/auth";

/**
 * 이메일 인증 코드 전송
 */
export function useSendVerificationCode() {
  return useMutation({
    ...$axios.auth.sendVerificationCode(),
    onSuccess: async () => {
      await alert("인증 코드가 전송되었습니다.");
    },
    onError: async (error: any) => {
      console.error("Send verification code failed:", error);
      await alert(
        error.response?.data?.message || "인증 코드 전송에 실패했습니다."
      );
    },
  });
}

/**
 * 이메일 인증
 */
export function useVerifyEmail() {
  return useMutation({
    ...$axios.auth.verifyEmail(),
    onError: async (error: any) => {
      console.error("Email verification failed:", error);
      await alert(
        error.response?.data?.message || "이메일 인증에 실패했습니다."
      );
    },
  });
}

/**
 * 회원가입
 */
export function useSignup() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.auth.signup(),
    onSuccess: async (data) => {
      // 1. 토큰 저장
      if (data.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
      }

      // 2. 사용자 정보 조회 시도
      try {
        console.log("Fetching user profile after signup...");
        const response = await axiosInstance.get("/users/me/profile");
        console.log("Profile response:", response);
        console.log("Profile data:", response.data);

        const backendUser = response.data.body;
        console.log("Backend user:", backendUser);

        // 백엔드 응답을 프론트엔드 User 타입으로 변환
        const userInfo = {
          id: String(backendUser.id),
          email: backendUser.email,
          name: backendUser.username,
          username: backendUser.username,
          phone: backendUser.phone || "",
          credit: backendUser.credit || 0,
          totalMinutes: backendUser.totalMinutes,
          profileImage: backendUser.profileImage,
          hasReceivedWelcomeCredit: backendUser.hasReceivedWelcomeCredit,
        };

        console.log("Mapped user info:", userInfo);

        // 3. Redux store에 사용자 정보 저장
        dispatch(setUser(userInfo));

        // 4. React Query 캐시 무효화 (AuthProvider가 최신 데이터를 다시 가져오도록)
        queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      } catch (error) {
        // 사용자 정보 조회 실패 시 에러 로그만 출력하고 조용히 진행
        console.error("Failed to fetch user info during signup:", error);
        console.error("Error response:", (error as any).response);
        console.error("Error message:", (error as any).message);
        // alert를 표시하지 않음 - AuthProvider가 나중에 사용자 정보를 가져올 것
      }

      // 5. 대시보드로 이동 (에러가 발생해도 이동)
      navigate("/dashboard");
    },
    onError: async (error: any) => {
      console.error("Signup failed:", error);
      await alert(error.response?.data?.message || "회원가입에 실패했습니다.");
    },
  });
}
