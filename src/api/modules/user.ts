import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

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
  type: "charge" | "usage";
  amount: number;
  description: string;
}

const user = {
  /**
   * 프로필 조회
   */
  getProfile: (): UseQueryOptions<User, Error, User, string[]> => ({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<User>("/user/profile");
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),

  /**
   * 프로필 수정
   */
  updateProfile: (): UseMutationOptions<
    User,
    Error,
    Partial<User>,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.patch<User>(
        "/user/profile",
        data
      );
      return result;
    },
  }),

  /**
   * 사용 내역 조회
   */
  getUsageHistory: (): UseQueryOptions<
    UsageRecord[],
    Error,
    UsageRecord[],
    string[]
  > => ({
    queryKey: ["user", "usage"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<UsageRecord[]>("/user/usage");
      return data;
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 크레딧 이력 조회
   */
  getCreditHistory: (): UseQueryOptions<
    CreditTransaction[],
    Error,
    CreditTransaction[],
    string[]
  > => ({
    queryKey: ["user", "credit"],
    queryFn: async () => {
      const { data } =
        await axiosInstance.get<CreditTransaction[]>("/user/credit");
      return data;
    },
    staleTime: 1 * 60 * 1000, // 1분
  }),

  /**
   * 크레딧 충전
   */
  chargeCredit: (): UseMutationOptions<void, Error, number, unknown> => ({
    mutationFn: async (amount) => {
      await axiosInstance.post("/user/credit/charge", { amount });
    },
  }),

  /**
   * 프로필 이미지 업로드
   */
  uploadProfileImage: (): UseMutationOptions<string, Error, File, unknown> => ({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("image", file);
      const { data } = await axiosInstance.post<{ url: string }>(
        "/user/profile/image",
        formData
      );
      return data.url;
    },
  }),

  /**
   * 회원 탈퇴
   */
  deleteAccount: (): UseMutationOptions<void, Error, void, unknown> => ({
    mutationFn: async () => {
      await axiosInstance.delete("/user/account");
    },
  }),
};

export default user;
