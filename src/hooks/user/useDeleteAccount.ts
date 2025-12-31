import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import $axios from '../../api/controller';
import { useAppDispatch } from '../../store/hooks';
import { clearUser } from '../../store/slices/userSlice';

export function useDeleteAccount() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();

    return useMutation({
        ...$axios.user.deleteAccount(),
        onSuccess: () => {
            // 토큰 삭제
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');

            // Redux store 초기화
            dispatch(clearUser());

            // 로그인 페이지로 이동
            navigate('/login', { replace: true });
        },
    });
}
