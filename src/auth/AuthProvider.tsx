import { createContext, useContext, ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import $axios from "../api/controller";
import { useAppDispatch } from "../store/hooks";
import { setUser, clearUser } from "../store/slices/userSlice";
import { User } from "../api/modules/user";

interface AuthContextValue {
  isLogin: boolean;
  isStaff: boolean;
  profile: User | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  isLogin: false,
  isStaff: false,
  profile: null,
  isLoading: true,
});

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth는 AuthProvider 내부에서만 사용할 수 있습니다.");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const pathname = location.pathname;
  const isLoginPath = pathname === "/login" || pathname.startsWith("/login/");
  const isSignupPath =
    pathname === "/signup" || pathname.startsWith("/signup/");
  const isFindPath = pathname.startsWith("/find-");
  const isPublicPath = isLoginPath || isSignupPath || isFindPath;

  // 토큰 존재 여부 확인
  const hasToken =
    !!localStorage.getItem("accessToken") ||
    !!localStorage.getItem("refreshToken");

  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery({
    ...$axios.user.getProfile(), // /users/me/profile 사용
    staleTime: 5 * 60 * 1000,
    retry: false, // 401/403 에러 시 재시도 하지 않음
    enabled: !isPublicPath && hasToken, // 공개 페이지가 아니고 토큰이 있을 때만 조회
  });

  // 사용자 정보를 Redux store에 동기화
  useEffect(() => {
    if (profile) {
      dispatch(setUser(profile));
    } else if (isError) {
      dispatch(clearUser());
    }
  }, [profile, isError, dispatch]);

  const isLogin = !isError && !!profile;
  const isStaff = false; // 백엔드에 is_staff 필드가 없으면 false

  const value: AuthContextValue = {
    isLogin,
    isStaff,
    profile: profile ?? null,
    isLoading: isPublicPath ? false : isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
