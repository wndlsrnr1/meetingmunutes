import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import $axios from "../../api/controller";
import { useAppDispatch } from "../../store/hooks";
import { setUser } from "../../store/slices/userSlice";
import { alert } from "../../utils/alertService";
import auth from "../../api/modules/auth";

export function useLogin() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  return useMutation({
    ...$axios.auth.login(),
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
      // 에러 처리
      console.error("Login failed:", error);
      await alert(error.response?.data?.message || "로그인에 실패했습니다.");
    },
  });
}

/**
 * 비밀번호 변경
 */
export function useChangePassword() {
  return useMutation({
    ...$axios.auth.changePassword(),
    onSuccess: async () => {
      await alert("비밀번호가 변경되었습니다.");
    },
    onError: async (error: any) => {
      console.error("Password change failed:", error);
      await alert(
        error.response?.data?.message || "비밀번호 변경에 실패했습니다."
      );
    },
  });
}
