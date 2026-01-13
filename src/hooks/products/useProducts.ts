import { useQuery } from "@tanstack/react-query";
import $axios from "../../api/controller";
import { ProductParams } from "../../api/modules/products";

/**
 * 상품 목록 조회
 */
export function useProducts(params?: ProductParams) {
  return useQuery($axios.products.getProducts(params));
}

/**
 * 상품 상세 조회
 */
export function useProduct(productId: number) {
  return useQuery($axios.products.getProduct(productId));
}
