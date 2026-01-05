import { UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  credit: number;
  totalMinutes?: number;
  profileImage?: string;
  hasReceivedWelcomeCredit?: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string; // userName이 아니라 name!
  termsOfService: boolean; // 이용약관 동의 (필수)
  privacyPolicy: boolean; // 개인정보 처리 동의 (필수)
  over14: boolean; // 만 14세 이상 (필수)
  marketingOptIn: boolean; // 마케팅 수신 동의 (선택) - marketingIn이 아니라 marketingOptIn!
}

export interface SignupResponse {
  accessToken: string;
  refreshToken: string;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface FindEmailRequest {
  phone: string;
}

export interface FindEmailResponse {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
}

export interface VerifyResetPasswordRequest {
  email: string;
  code: string;
  newPassword: string;
}

const auth = {
  /**
   * 로그인
   */
  login: (): UseMutationOptions<
    LoginResponse,
    Error,
    LoginRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<LoginResponse>(
        "/auth/login",
        data
      );
      return result;
    },
  }),

  /**
   * 내 정보 조회
   */
  getMe: async (): Promise<User> => {
    const { data } = await axiosInstance.get<User>("/users/me");
    return data;
  },

  /**
   * 회원가입
   */
  signup: (): UseMutationOptions<
    SignupResponse,
    Error,
    SignupRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<SignupResponse>(
        "/registration/signup",
        data
      );
      return result;
    },
  }),

  /**
   * 이메일 인증 코드 전송
   */
  sendVerificationCode: (): UseMutationOptions<
    void,
    Error,
    string,
    unknown
  > => ({
    mutationFn: async (email) => {
      await axiosInstance.post("/registration/email-verification/request", {
        email,
      });
    },
  }),

  /**
   * 이메일 인증
   */
  verifyEmail: (): UseMutationOptions<
    boolean,
    Error,
    VerifyEmailRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      // 204 No Content 응답 처리
      await axiosInstance.post("/registration/email-verification/verify", data);
      // 204 응답이 오면 성공
      return true;
    },
  }),

  /**
   * 비밀번호 변경
   */
  changePassword: (): UseMutationOptions<
    void,
    Error,
    ChangePasswordRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      await axiosInstance.post("/users/password/change", data);
    },
  }),

  /**
   * 로그아웃
   */
  logout: (): UseMutationOptions<void, Error, void, unknown> => ({
    mutationFn: async () => {
      await axiosInstance.post("/auth/logout");
    },
  }),

  /**
   * 이메일 찾기
   */
  findEmail: (): UseMutationOptions<
    FindEmailResponse,
    Error,
    FindEmailRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<FindEmailResponse>(
        "/auth/find-email",
        data
      );
      return result;
    },
  }),

  /**
   * 비밀번호 재설정 요청
   */
  resetPassword: (): UseMutationOptions<
    void,
    Error,
    ResetPasswordRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      await axiosInstance.post("/auth/password/reset/request", data);
    },
  }),

  /**
   * 비밀번호 재설정 확인
   */
  verifyResetPassword: (): UseMutationOptions<
    void,
    Error,
    VerifyResetPasswordRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      await axiosInstance.post("/auth/password/reset/confirm", data);
    },
  }),
};

export default auth;
