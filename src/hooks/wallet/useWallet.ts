import { useQuery } from "@tanstack/react-query";
import $axios from "../../api/controller";
import { TransactionParams } from "../../api/modules/wallet";

/**
 * 지갑 잔액 조회
 */
export function useWallet() {
  return useQuery($axios.wallet.getWallet());
}

/**
 * 거래 내역 조회
 */
export function useTransactions(params?: TransactionParams) {
  return useQuery($axios.wallet.getTransactions(params));
}
