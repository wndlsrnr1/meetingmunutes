import { UseQueryOptions } from "@tanstack/react-query";
import axiosInstance from "../axiosInstance";

// 백엔드 API 응답 래퍼 타입
interface ApiResponse<T> {
  errorCode: string | null;
  errorMessage: string | null;
  body: T;
}

// 상품 타입 (리소스 타입)
export type ResourceType = "CREDIT" | "STORAGE" | "STORAGE_BYTE";

// 상품 정보
export interface Product {
  id: number;
  name: string; // 예: "Basic Credit Pack"
  amount: number; // 상품 수량 (크레딧 개수 또는 스토리지 용량)
  price: number; // 가격 (원)
  resourceType: ResourceType;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

// 상품 목록 응답 (페이지네이션)
export interface ProductsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
}

// 상품 조회 파라미터
export interface ProductParams {
  keyword?: string; // 검색어 (상품명)
  resourceType?: ResourceType; // 리소스 타입 필터
  page?: number;
  size?: number;
  sort?: string[];
}

const products = {
  /**
   * 상품 목록 조회
   */
  getProducts: (
    params?: ProductParams
  ): UseQueryOptions<
    ProductsResponse,
    Error,
    ProductsResponse,
    (string | ProductParams | undefined)[]
  > => ({
    queryKey: ["products", params],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<ProductsResponse>>(
        "/products",
        {
          params: {
            keyword: params?.keyword,
            resourceType: params?.resourceType,
            page: params?.page ?? 0,
            size: params?.size ?? 20,
            sort: params?.sort,
          },
        }
      );
      return data.body;
    },
    staleTime: 5 * 60 * 1000, // 5분 (상품은 자주 변하지 않음)
  }),

  /**
   * 상품 상세 조회
   */
  getProduct: (
    productId: number
  ): UseQueryOptions<Product, Error, Product, string[]> => ({
    queryKey: ["products", String(productId)],
    queryFn: async () => {
      const { data } = await axiosInstance.get<ApiResponse<Product>>(
        `/products/${productId}`
      );
      return data.body;
    },
    staleTime: 5 * 60 * 1000, // 5분
  }),
};

export default products;
