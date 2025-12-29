import { useState } from 'react';
import { UseFormRegister, FieldError } from 'react-hook-form';
import { Eye, EyeOff, Lock } from 'lucide-react';

interface FormPasswordInputProps {
  label: string;
  name: string;
  register: UseFormRegister<any>;
  error?: FieldError;
  placeholder?: string;
  required?: boolean;
  helpText?: string;
  showStrength?: boolean;
  strength?: {
    hasMinLength: boolean;
    hasLetter: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
    isValid: boolean;
  };
}

/**
 * React Hook Form용 비밀번호 Input 컴포넌트
 */
export function FormPasswordInput({ 
  label, 
  name, 
  register, 
  error, 
  placeholder,
  required,
  helpText,
  showStrength,
  strength
}: FormPasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label className="block text-neutral-700 mb-2">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
        <input
          type={showPassword ? 'text' : 'password'}
          {...register(name)}
          className={`w-full pl-10 pr-12 py-3 border ${
            error 
              ? 'border-error focus:ring-error' 
              : 'border-neutral-300 focus:ring-brand-primary'
          } rounded-lg focus:ring-2 focus:border-transparent transition-colors`}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
      </div>
      
      {error && (
        <p className="text-error mt-1 text-sm">{error.message}</p>
      )}
      
      {showStrength && strength && !error && (
        <div className="mt-2 space-y-1">
          <StrengthIndicator 
            label="8자 이상" 
            valid={strength.hasMinLength} 
          />
          <StrengthIndicator 
            label="영문 포함" 
            valid={strength.hasLetter} 
          />
          <StrengthIndicator 
            label="숫자 포함" 
            valid={strength.hasNumber} 
          />
          <StrengthIndicator 
            label="특수문자 포함" 
            valid={strength.hasSpecial} 
          />
        </div>
      )}
      
      {helpText && !error && !showStrength && (
        <p className="text-neutral-500 mt-1 text-sm">{helpText}</p>
      )}
    </div>
  );
}

function StrengthIndicator({ label, valid }: { label: string; valid: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm ${
      valid ? 'text-success' : 'text-neutral-500'
    }`}>
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
        valid ? 'bg-success border-success' : 'border-neutral-300'
      }`}>
        {valid && <span className="text-white text-xs">✓</span>}
      </div>
      {label}
    </div>
  );
}
