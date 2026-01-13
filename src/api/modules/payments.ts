import { UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 결제 상태
export type PaymentStatus =
  | "PENDING"
  | "AWAITING_CALLBACK"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED";

// 결제 방법
export type PaymentMethod = "CARD" | "TRANSFER" | "VIRTUAL_ACCOUNT";

// 결제 정보
export interface Payment {
  id: number;
  orderId: number;
  amount: number;
  pgTransactionId: string;
  status: PaymentStatus;
  pgProvider: string; // PG사 제공자 (예: "MOCK_PG")
  createdAt: string; // ISO 8601
}

// 결제 생성 요청
export interface CreatePaymentRequest {
  orderId: number; // number 타입으로 수정
  amount: number;
  paymentMethod: PaymentMethod;
}

// 결제 성공 확인 요청
export interface PaymentSuccessRequest {
  paymentKey: string;
  orderId: number; // number 타입으로 수정
}

const payment = {
  /**
   * 결제 생성
   */
  createPayment: (): UseMutationOptions<
    Payment,
    Error,
    CreatePaymentRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<ApiResponse<Payment>>(
        "/payments",
        data
      );
      return result.body;
    },
  }),

  /**
   * 결제 조회
   */
  getPayment: (
    paymentId: number
  ): UseQueryOptions<Payment, Error, Payment, string[]> => ({
    queryKey: ["payment", String(paymentId)],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Payment>>(
        `/payments/${paymentId}`
      );
      return data.body;
    },
    staleTime: 30 * 1000, // 30초
  }),

  /**
   * 주문별 결제 조회
   */
  getPaymentsByOrder: (
    orderId: number
  ): UseQueryOptions<Payment[], Error, Payment[], (string | number)[]> => ({
    queryKey: ["payments", "order", orderId],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Payment[]>>(
        `/payments/order/${orderId}`
      );
      return data.body;
    },
    staleTime: 30 * 1000, // 30초
  }),

  /**
   * 결제 성공 확인 (PG사 승인 후 호출)
   */
  confirmPaymentSuccess: (): UseMutationOptions<
    Payment,
    Error,
    PaymentSuccessRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<ApiResponse<Payment>>(
        "/payments/success",
        data
      );
      return result.body;
    },
  }),
};

export default payment;
