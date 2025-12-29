import { regExp } from './regexp';

export const validateEmail = (email: string): boolean => {
  return regExp.email.test(email);
};

export const validatePassword = (password: string): boolean => {
  return regExp.password.test(password);
};

/**
 * 비밀번호 상세 검증 (8자 이상, 영문, 숫자, 특수문자 포함)
 */
export const validatePasswordDetailed = (password: string): boolean => {
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  return hasMinLength && hasLetter && hasNumber && hasSpecialChar;
};

export const validateName = (name: string): boolean => {
  return regExp.name.test(name);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^010-\d{4}-\d{4}$/;
  return phoneRegex.test(phone);
};

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  }
  return phone;
};