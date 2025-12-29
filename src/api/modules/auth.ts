import { UseMutationOptions } from '@tanstack/react-query';
import axiosInstance from '../axiosInstance';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  credit: number;
  profileImage?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
}

export interface VerifyEmailRequest {
  email: string;
  code: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

const auth = {
  /**
   * 로그인
   */
  login: (): UseMutationOptions<User, Error, LoginRequest, unknown> => ({
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.post<User>('/auth/login', data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        id: '1',
        email: data.email,
        name: '홍길동',
        phone: '010-1234-5678',
        credit: 10000,
      };
    },
  }),

  /**
   * 회원가입
   */
  signup: (): UseMutationOptions<User, Error, SignupRequest, unknown> => ({
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.post<User>('/auth/signup', data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        id: Date.now().toString(),
        email: data.email,
        name: data.name,
        phone: data.phone,
        credit: 0,
      };
    },
  }),

  /**
   * 이메일 인증 코드 전송
   */
  sendVerificationCode: (): UseMutationOptions<void, Error, string, unknown> => ({
    mutationFn: async (email) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.post('/auth/send-verification', { email });

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log(`Verification code sent to ${email}`);
    },
  }),

  /**
   * 이메일 인증
   */
  verifyEmail: (): UseMutationOptions<boolean, Error, VerifyEmailRequest, unknown> => ({
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.post<{ success: boolean }>('/auth/verify-email', data);
      // return result.success;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return data.code === '123456'; // 테스트용 코드
    },
  }),

  /**
   * 비밀번호 변경
   */
  changePassword: (): UseMutationOptions<void, Error, ChangePasswordRequest, unknown> => ({
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.post('/auth/change-password', data);

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
    },
  }),

  /**
   * 로그아웃
   */
  logout: (): UseMutationOptions<void, Error, void, unknown> => ({
    mutationFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.post('/auth/logout');

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 300));
    },
  }),
};

export default auth;
