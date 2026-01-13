import { useMutation, useQueryClient } from "@tanstack/react-query";
import $axios from "../../api/controller";

/**
 * 주문 생성
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.orders.createOrder(),
    onSuccess: () => {
      // 주문 생성 후 지갑 정보 갱신
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
  });
}
