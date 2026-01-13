import { UseMutationOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 주문 상태
export type OrderStatus = "PENDING" | "COMPLETED" | "CANCELLED";

// 주문 아이템
export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

// 주문 정보
export interface Order {
  id: number;
  totalPrice: number;
  orderItems: OrderItem[];
  status: OrderStatus;
  createdAt: string; // ISO 8601
}

// 주문 생성 요청
export interface CreateOrderRequest {
  orderItems: {
    productId: number;
    quantity: number;
  }[];
}

const orders = {
  /**
   * 주문 생성
   */
  createOrder: (): UseMutationOptions<
    Order,
    Error,
    CreateOrderRequest,
    unknown
  > => ({
    mutationFn: async (data) => {
      const { data: result } = await axiosInstance.post<ApiResponse<Order>>(
        "/orders",
        data
      );
      return result.body;
    },
  }),
};

export default orders;
