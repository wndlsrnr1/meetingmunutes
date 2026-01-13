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
      // 결제 생성 후 지갑 및 사용자 정보 갱신
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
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
export function usePaymentsByOrder(orderId: number) {
  return useQuery($axios.payment.getPaymentsByOrder(orderId));
}

/**
 * 결제 성공 확인
 */
export function useConfirmPaymentSuccess() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.payment.confirmPaymentSuccess(),
    onSuccess: () => {
      // 결제 성공 확인 후 지갑 및 사용자 정보 갱신
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["user", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["wallet", "transactions"] });
    },
  });
}
