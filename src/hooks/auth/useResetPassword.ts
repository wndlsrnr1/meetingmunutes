import { useMutation } from '@tanstack/react-query';
import $axios from '../../api/controller';

export function useResetPassword() {
    return useMutation($axios.auth.resetPassword());
}

export function useVerifyResetPassword() {
    return useMutation($axios.auth.verifyResetPassword());
}
