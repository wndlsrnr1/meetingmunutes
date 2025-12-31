import { UseMutationOptions } from '@tanstack/react-query';
import axiosInstance from '../axiosInstance';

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
  user: User;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
}

export interface SignupResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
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
  login: (): UseMutationOptions<LoginResponse, Error, LoginRequest, unknown> => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<LoginResponse>('/auth/login', data);
      return result;
    },
  }),

  /**
   * 회원가입
   */
  signup: (): UseMutationOptions<SignupResponse, Error, SignupRequest, unknown> => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<SignupResponse>('/auth/signup', data);
      return result;
    },
  }),

  /**
   * 이메일 인증 코드 전송
   */
  sendVerificationCode: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (email) => {
      await axiosInstance.post('/auth/send-verification', { email });
    },
  }),

  /**
   * 이메일 인증
   */
  verifyEmail: (): UseMutationOptions<boolean, Error, VerifyEmailRequest, unknown> => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<{ success: boolean }>('/auth/verify-email', data);
      return result.success;
    },
  }),

  /**
   * 비밀번호 변경
   */
  changePassword: (): UseMutationOptions<void, Error, ChangePasswordRequest, unknown> => ({
    mutationFn: async (data) => {
      await axiosInstance.post('/auth/change-password', data);
    },
  }),

  /**
   * 로그아웃
   */
  logout: (): UseMutationOptions<void, Error, void, unknown> => ({
    mutationFn: async () => {
      await axiosInstance.post('/auth/logout');
    },
  }),

  /**
   * 이메일 찾기
   */
  findEmail: (): UseMutationOptions<FindEmailResponse, Error, FindEmailRequest, unknown> => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<FindEmailResponse>('/auth/find-email', data);
      return result;
    },
  }),

  /**
   * 비밀번호 재설정 요청
   */
  resetPassword: (): UseMutationOptions<void, Error, ResetPasswordRequest, unknown> => ({
    mutationFn: async (data) => {
      await axiosInstance.post('/auth/reset-password', data);
    },
  }),

  /**
   * 비밀번호 재설정 확인
   */
  verifyResetPassword: (): UseMutationOptions<void, Error, VerifyResetPasswordRequest, unknown> => ({
    mutationFn: async (data) => {
      await axiosInstance.post('/auth/verify-reset-password', data);
    },
  }),
};

export default auth;
