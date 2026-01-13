import { UseQueryOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 지갑 정보
export interface Wallet {
  id: number;
  companyId: number;
  creditBalance: number; // 크레딧 잔액
  storageBytes: number; // 스토리지 용량 (바이트)
  storageExpiresAt: string | null; // 스토리지 만료일 (ISO 8601)
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// 거래 타입
export type TransactionType = "PURCHASE" | "USAGE" | "REFUND";

// 리소스 타입
export type ResourceType = "CREDIT" | "STORAGE";

// 거래 내역
export interface Transaction {
  id: number;
  transactionType: TransactionType;
  resourceType: ResourceType;
  amount: number;
  orderId: number | null;
  description: string;
  price?: number; // 결제 금액
  createdAt: string; // ISO 8601
}

// 거래 내역 목록 응답
export interface TransactionsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Transaction[];
}

// 거래 내역 조회 파라미터
export interface TransactionParams {
  page?: number;
  size?: number;
  sort?: string;
}

const wallet = {
  /**
   * 지갑 잔액 조회
   */
  getWallet: (): UseQueryOptions<Wallet, Error, Wallet, string[]> => ({
    queryKey: ["wallet"],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Wallet>>("/wallet");
      return data.body;
    },
    staleTime: 30 * 1000, // 30초
  }),

  /**
   * 거래 내역 조회 (페이지네이션)
   */
  getTransactions: (
    params?: TransactionParams
  ): UseQueryOptions<
    TransactionsResponse,
    Error,
    TransactionsResponse,
    (string | TransactionParams | undefined)[]
  > => ({
    queryKey: ["wallet", "transactions", params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<
        ApiResponse<TransactionsResponse>
      >("/wallet/transactions", {
        params: {
          page: params?.page ?? 1,
          size: params?.size ?? 10,
          sort: params?.sort ?? "createdAt,desc",
        },
      });
      return data.body;
    },
    staleTime: 30 * 1000, // 30초
  }),
};

export default wallet;
