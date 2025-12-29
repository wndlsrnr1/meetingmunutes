import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import $axios from '../../api/controller';

/**
 * 템플릿 목록 조회
 */
export function useTemplates() {
  return useQuery($axios.templates.getTemplates());
}

/**
 * 단일 템플릿 조회
 */
export function useTemplate(id: string) {
  return useQuery($axios.templates.getTemplate(id));
}

/**
 * 템플릿 생성
 */
export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.templates.createTemplate(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
}

/**
 * 템플릿 수정
 */
export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.templates.updateTemplate(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
}

/**
 * 템플릿 삭제
 */
export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    ...$axios.templates.deleteTemplate(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['templates'] });
    },
  });
}
