import { UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 결제 상태
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "CANCELLED";

// 결제 방법
export type PaymentMethod = "CARD" | "TRANSFER" | "VIRTUAL_ACCOUNT";

// 결제 정보
export interface Payment {
  id: number;
  orderId: string;
  amount: number;
  pgtransactionId: string;
  status: PaymentStatus;
  approvedAt: string; // ISO 8601
  createdAt?: string; // ISO 8601
}

// 결제 생성 요청
export interface CreatePaymentRequest {
  orderId: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

// 결제 콜백 요청 (PG사에서 호출)
export interface PaymentCallbackRequest {
  paymentKey: string;
  orderId: string;
  amount: number;
  status: string; // PG사의 상태 값 (예: "DONE")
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
    orderId: string
  ): UseQueryOptions<Payment[], Error, Payment[], string[]> => ({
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
   * 결제 콜백 처리 (PG사에서 호출)
   */
  handlePaymentCallback: (): UseMutationOptions<
    Payment,
    Error,
    PaymentCallbackRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<ApiResponse<Payment>>(
        "/payments/callback",
        data
      );
      return result.body;
    },
  }),
};

export default payment;
