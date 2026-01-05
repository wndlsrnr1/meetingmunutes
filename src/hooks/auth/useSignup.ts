import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import $axios from "../../api/controller";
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

  return useMutation({
    ...$axios.auth.signup(),
    onSuccess: async (data) => {
      try {
        // 1. 토큰 저장
        if (data.accessToken) {
          localStorage.setItem("accessToken", data.accessToken);
          localStorage.setItem("refreshToken", data.refreshToken);
        }

        // 2. 사용자 정보 조회
        const userInfo = await auth.getMe();

        // 3. Redux store에 사용자 정보 저장
        dispatch(setUser(userInfo));

        // 4. 대시보드로 이동
        navigate("/dashboard");
      } catch (error) {
        console.error("Failed to fetch user info:", error);
        await alert("사용자 정보를 가져오는데 실패했습니다.");
      }
    },
    onError: async (error: any) => {
      console.error("Signup failed:", error);
      await alert(error.response?.data?.message || "회원가입에 실패했습니다.");
    },
  });
}
