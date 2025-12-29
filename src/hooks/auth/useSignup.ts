import { useMutation } from '@tanstack/react-query';
import $axios from '../../api/controller';

/**
 * 이메일 인증 코드 전송
 */
export function useSendVerificationCode() {
  return useMutation($axios.auth.sendVerificationCode());
}

/**
 * 이메일 인증
 */
export function useVerifyEmail() {
  return useMutation($axios.auth.verifyEmail());
}

/**
 * 회원가입
 */
export function useSignup() {
  return useMutation($axios.auth.signup());
}
