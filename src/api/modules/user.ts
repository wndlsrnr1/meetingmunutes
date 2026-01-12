import { UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 백엔드 User 응답 타입
interface BackendUser {
  id: number;
  email: string;
  username: string;
  type: string;
  isActive: boolean;
  phone?: string;
  phoneNumber?: string; // 백엔드가 phoneNumber를 사용할 수도 있음
  credit?: number;
  totalMinutes?: number;
  profileImage?: string;
  hasReceivedWelcomeCredit?: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  username?: string; // 백엔드가 username 필드를 사용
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

// 백엔드 응답을 프론트엔드 User 타입으로 변환
function mapBackendUserToUser(backendUser: BackendUser): User {
  return {
    id: String(backendUser.id),
    email: backendUser.email,
    name: backendUser.username, // username을 name으로 매핑
    username: backendUser.username,
    phone: backendUser.phone || backendUser.phoneNumber || "",
    credit: backendUser.credit || 0,
    totalMinutes: backendUser.totalMinutes,
    profileImage: backendUser.profileImage,
    hasReceivedWelcomeCredit: backendUser.hasReceivedWelcomeCredit,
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

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

const user = {
  /**
   * 프로필 조회
   */
  getProfile: (): UseQueryOptions<User, Error, User, string[]> => ({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      const { data } =
        await axiosInstance.get<ApiResponse<BackendUser>>("/users/me/profile");
      return mapBackendUserToUser(data.body);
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
      // 프론트엔드 User 타입을 백엔드 형식으로 변환
      const backendData: any = {};

      // name → username 매핑 (값이 있을 때���)
      if (data.name && data.name.trim()) {
        backendData.username = data.name.trim();
      }

      // phone → phoneNumber 매핑 (값이 있을 때만)
      if (data.phone && data.phone.trim()) {
        backendData.phoneNumber = data.phone.trim();
      }

      // profileImage 필드 (값이 있을 때만)
      if (data.profileImage) {
        backendData.profileImage = data.profileImage;
      }

      console.log("프로필 수정 요청:", backendData);

      // 최소한 username이나 phoneNumber 중 하나는 있어야 함
      if (!backendData.username && !backendData.phoneNumber) {
        throw new Error("이름 또는 전화번호 중 하나는 필수입니다.");
      }

      const response = await axiosInstance.patch("/users/me", backendData);

      console.log("프로필 수정 응답:", response.data);
      console.log("응답 키들:", Object.keys(response.data || {}));

      // 백엔드 응답이 ApiResponse<BackendUser> 형태인지, 아니면 직접 BackendUser인지 확인
      let backendUser: BackendUser | null = null;

      // ApiResponse 래퍼가 있는 경우
      if (response.data && "body" in response.data) {
        console.log("응답 형태: ApiResponse 래퍼");
        const apiResponse = response.data as ApiResponse<BackendUser>;

        // 에러 코드가 있으면 실패 처리
        if (apiResponse.errorCode) {
          console.error("에러 코드:", apiResponse.errorCode);
          throw new Error(
            apiResponse.errorMessage || "프로필 수정에 실패했습니다."
          );
        }

        // body가 있으면 사용
        if (apiResponse.body) {
          backendUser = apiResponse.body;
        }
      }
      // 직접 BackendUser 객체인 경우 (id, email, username이 있어야 함)
      else if (
        response.data &&
        typeof response.data === "object" &&
        "id" in response.data &&
        "email" in response.data
      ) {
        console.log("응답 형태: 직접 BackendUser");
        backendUser = response.data as BackendUser;
      }

      // 응답 데이터가 없거나 불완전하면 프로필을 다시 조회
      if (!backendUser) {
        console.log("⚠️ 응답 body가 비어있음 - 프로필 재조회");
        const profileResponse =
          await axiosInstance.get<ApiResponse<BackendUser>>(
            "/users/me/profile"
          );
        backendUser = profileResponse.data.body;
      }

      console.log("최종 백엔드 사용자:", backendUser);
      const mappedUser = mapBackendUserToUser(backendUser);
      console.log("매핑된 사용자:", mappedUser);

      return mappedUser;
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
      await axiosInstance.post("/users/account/delete");
    },
  }),

  /**
   * 비밀번호 변경
   */
  changePassword: (): UseMutationOptions<
    void,
    Error,
    ChangePasswordData,
    unknown
  > => ({
    mutationFn: async (data) => {
      await axiosInstance.post("/users/password/change", data);
    },
  }),
};

export default user;
