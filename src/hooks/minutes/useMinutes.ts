import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../../api/controller";

/**
 * 회의록 목록 조회 hook
 */
export function useMinutesList() {
  return useQuery({
    ...api.minutes.getMinutesList(),
    staleTime: 1000 * 60 * 5, // 5분
  });
}

/**
 * 회의록 상세 조회 hook
 */
export function useMinutesDetail(id: number) {
  return useQuery({
    ...api.minutes.getMinutesDetail(id),
    enabled: !!id,
  });
}

/**
 * 회의록 생성 hook
 */
export function useCreateMinutes() {
  const queryClient = useQueryClient();

  return useMutation({
    ...api.minutes.createMinutes(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
    },
  });
}

/**
 * 회의록 수정 hook
 */
export function useUpdateMinutes() {
  const queryClient = useQueryClient();

  return useMutation({
    ...api.minutes.updateMinutes(),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
      queryClient.invalidateQueries({ queryKey: ["minutes", variables.id] });
    },
  });
}

/**
 * 회의록 삭제 hook
 */
export function useDeleteMinutes() {
  const queryClient = useQueryClient();

  return useMutation({
    ...api.minutes.deleteMinutes(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["minutes"] });
    },
  });
}
