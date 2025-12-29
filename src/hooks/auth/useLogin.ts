import { useMutation } from '@tanstack/react-query';
import $axios from '../../api/controller';

export function useLogin() {
  return useMutation($axios.auth.login());
}

/**
 * 비밀번호 변경
 */
export function useChangePassword() {
  return useMutation($axios.auth.changePassword());
}