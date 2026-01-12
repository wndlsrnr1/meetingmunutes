import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import $axios from "../../api/controller";

/**
 * 결제 생성
 */
export function useCreatePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.payment.createPayment(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["user", "credit"] });
    },
  });
}

/**
 * 결제 조회
 */
export function usePayment(paymentId: number) {
  return useQuery($axios.payment.getPayment(paymentId));
}

/**
 * 주문별 결제 조회
 */
export function usePaymentsByOrder(orderId: string) {
  return useQuery($axios.payment.getPaymentsByOrder(orderId));
}

/**
 * 결제 콜백 처리
 */
export function usePaymentCallback() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.payment.handlePaymentCallback(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["user", "credit"] });
    },
  });
}
