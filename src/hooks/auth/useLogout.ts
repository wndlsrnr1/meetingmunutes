import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import $axios from '../../api/controller';
import { useAppDispatch } from '../../store/hooks';
import { clearUser } from '../../store/slices/userSlice';

/**
 * 로그아웃 훅
 */
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    ...$axios.auth.logout(),
    onSuccess: () => {
      // localStorage에서 토큰 제거
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      // Redux store 초기화
      dispatch(clearUser());

      // React Query 캐시 초기화
      queryClient.clear();

      // 로그인 페이지로 리다이렉트
      navigate('/login', { replace: true });
    },
  });
}