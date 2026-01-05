/**
 * Form Validation Utilities
 * React Hook Form 및 일반 폼 검증에 사용되는 유틸리티 함수
 */

import { RegisterOptions } from "react-hook-form";

/**
 * 이메일 validation
 */
export const emailValidation: RegisterOptions = {
  required: "이메일을 입력해주세요",
  pattern: {
    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    message: "올바른 이메일 형식이 아닙니다",
  },
};

/**
 * 비밀번호 validation (기본)
 */
export const passwordValidation: RegisterOptions = {
  required: "비밀번호를 입력해주세요",
  minLength: {
    value: 8,
    message: "비밀번호는 8자 이상이어야 합니다",
  },
};

/**
 * 비밀번호 validation (복잡도 체크 포함)
 */
export const passwordComplexValidation: RegisterOptions = {
  required: "비밀번호를 입력해주세요",
  minLength: {
    value: 8,
    message: "비밀번호는 8자 이상이어야 합니다",
  },
  validate: {
    hasLetter: (value: string) =>
      /[a-zA-Z]/.test(value) || "영문을 포함해야 합니다",
    hasNumber: (value: string) =>
      /[0-9]/.test(value) || "숫자를 포함해야 합니다",
    hasSpecial: (value: string) =>
      /[!@#$%^&*(),.?":{}|<>]/.test(value) || "특수문자를 포함해야 합니다",
  },
};

/**
 * 비밀번호 확인 validation
 */
export const confirmPasswordValidation = (
  password: string
): RegisterOptions => ({
  required: "비밀번호 확인을 입력해주세요",
  validate: (value: string) =>
    value === password || "비밀번호가 일치하지 않습니다",
});

/**
 * 이름 validation
 */
export const nameValidation: RegisterOptions = {
  required: "이름을 입력해주세요",
  minLength: {
    value: 2,
    message: "이름은 2자 이상이어야 합니다",
  },
  maxLength: {
    value: 50,
    message: "이름은 50자 이하여야 합니다",
  },
};

/**
 * 전화번호 validation (한국 형식)
 */
export const phoneValidation: RegisterOptions = {
  pattern: {
    value: /^01[0-9]-[0-9]{3,4}-[0-9]{4}$/,
    message: "올바른 전화번호 형식이 아닙니다 (예: 010-1234-5678)",
  },
};

/**
 * 인증번호 validation (6자리)
 */
export const verificationCodeValidation: RegisterOptions = {
  required: "인증번호를 입력해주세요",
  pattern: {
    value: /^[0-9]{6}$/,
    message: "6자리 숫자를 입력해주세요",
  },
};

/**
 * 날짜 validation (미래 날짜)
 */
export const futureDateValidation: RegisterOptions = {
  required: "날짜를 선택해주세요",
  validate: (value: string) => {
    const selectedDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate >= today || "오늘 이후의 날짜를 선택해주세요";
  },
};

/**
 * 시간 validation
 */
export const timeValidation: RegisterOptions = {
  required: "시간을 선택해주세요",
};

/**
 * 시작/종료 시간 validation
 */
export const endTimeValidation = (startTime: string): RegisterOptions => ({
  required: "종료 시간을 선택해주세요",
  validate: (endTime: string) => {
    if (!startTime) return true;
    return endTime > startTime || "종료 시간은 시작 시간보다 늦어야 합니다";
  },
});

/**
 * 선택적 이메일 validation (빈 값 허용)
 */
export const optionalEmailValidation: RegisterOptions = {
  pattern: {
    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    message: "올바른 이메일 형식이 아닙니다",
  },
};

/**
 * 비밀번호 복잡도 체크 함수 (실시간 검증용)
 */
export function validatePasswordDetailed(password: string) {
  const specialCharRegex = /[!@#$%^&*(),.?":{}|<>\-_+=\[\]\\\/~`';]/;
  return {
    hasMinLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: specialCharRegex.test(password),
    score: (() => {
      let score = 0;
      if (password.length >= 8) score++;
      if (/[a-zA-Z]/.test(password)) score++;
      if (/[0-9]/.test(password)) score++;
      if (specialCharRegex.test(password)) score++;
      return score;
    })(),
    isValid:
      password.length >= 8 &&
      /[a-zA-Z]/.test(password) &&
      /[0-9]/.test(password) &&
      specialCharRegex.test(password),
  };
}
