import { UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import axiosInstance from '../axiosInstance';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  credit: number;
  totalMinutes?: number; // 총 이용 가능 시간 (분 단위)
  profileImage?: string;
  hasReceivedWelcomeCredit?: boolean; // 최초 가입 3시간 무료 크레딧 수령 여부
  storageSubscription?: {
    isActive: boolean;
    expiryDate?: string; // ISO 8601 format
    capacity: string; // e.g., "1TB"
  };
}

export interface UsageRecord {
  id: string;
  date: string;
  meetingTitle: string;
  duration: number;
  cost: number;
}

export interface CreditTransaction {
  id: string;
  date: string;
  type: 'charge' | 'usage';
  amount: number;
  description: string;
}

const user = {
  /**
   * 프로필 조회
   */
  getProfile: (): UseQueryOptions<User, Error, User, string[]> => ({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<User>('/user/profile');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        id: '1',
        email: 'user@example.com',
        name: '홍길동',
        phone: '010-1234-5678',
        credit: 10000,
        totalMinutes: 303, // 5시간 3분 (테스트용)
        // 스토리지 구독 예시 (테스트용)
        // 활성화 상태를 보려면 아래 주석을 해제하세요
        // storageSubscription: {
        //   isActive: true,
        //   expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(), // 180일 후
        //   capacity: '1TB',
        // },
      };
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 프로필 수정
   */
  updateProfile: (): UseMutationOptions<User, Error, Partial<User>, unknown> => ({
    mutationFn: async (data) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data: result } = await axiosInstance.patch<User>('/user/profile', data);
      // return result;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const currentUser = {
        id: '1',
        email: 'user@example.com',
        name: '홍길동',
        phone: '010-1234-5678',
        credit: 10000,
      };
      
      return { ...currentUser, ...data };
    },
  }),

  /**
   * 사용 내역 조회
   */
  getUsageHistory: (): UseQueryOptions<UsageRecord[], Error, UsageRecord[], string[]> => ({
    queryKey: ['user', 'usage'],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<UsageRecord[]>('/user/usage');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return [
        {
          id: '1',
          date: '2024-03-15',
          meetingTitle: '2024년 1분기 전략 회의',
          duration: 3600,
          cost: 500,
        },
        {
          id: '2',
          date: '2024-03-10',
          meetingTitle: '프로젝트 킥오프 미팅',
          duration: 1800,
          cost: 250,
        },
        {
          id: '3',
          date: '2024-03-05',
          meetingTitle: '주간 팀 미팅',
          duration: 1200,
          cost: 170,
        },
      ];
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 크레딧 이력 조회
   */
  getCreditHistory: (): UseQueryOptions<CreditTransaction[], Error, CreditTransaction[], string[]> => ({
    queryKey: ['user', 'credit'],
    queryFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const { data } = await axiosInstance.get<CreditTransaction[]>('/user/credit');
      // return data;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 500));
      return [
        {
          id: '1',
          date: '2024-03-01',
          type: 'charge',
          amount: 10000,
          description: '크레딧 충전',
        },
        {
          id: '2',
          date: '2024-03-15',
          type: 'usage',
          amount: -500,
          description: '2024년 1분기 전략 회의',
        },
        {
          id: '3',
          date: '2024-03-10',
          type: 'usage',
          amount: -250,
          description: '프로젝트 킥오프 미팅',
        },
      ];
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 크레딧 충전
   */
  chargeCredit: (): UseMutationOptions<void, Error, number, unknown> => ({
    mutationFn: async (amount) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.post('/user/credit/charge', { amount });

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 1000));
    },
  }),

  /**
   * 프로필 이미지 업로드
   */
  uploadProfileImage: (): UseMutationOptions<string, Error, File, unknown> => ({
    mutationFn: async (file) => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // const formData = new FormData();
      // formData.append('image', file);
      // const { data } = await axiosInstance.post<{ url: string }>('/user/profile/image', formData);
      // return data.url;

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 1000));
      return URL.createObjectURL(file);
    },
  }),

  /**
   * 회원 탈퇴
   */
  deleteAccount: (): UseMutationOptions<void, Error, void, unknown> => ({
    mutationFn: async () => {
      // Mock: 실제 API 연동 시 아래 주석 해제
      // await axiosInstance.delete('/user/account');

      // Mock 데이터 (개발용)
      await new Promise(resolve => setTimeout(resolve, 1000));
    },
  }),
};

export default user;