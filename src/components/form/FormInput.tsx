import { UseFormRegister, FieldError } from "react-hook-form";

interface FormInputProps {
  label: string;
  name: string;
  type?: string;
  register: UseFormRegister<any>;
  error?: FieldError;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  icon?: React.ReactNode;
  helpText?: string;
}

/**
 * React Hook Form용 통합 Input 컴포넌트
 */
export function FormInput({
  label,
  name,
  type = "text",
  register,
  error,
  placeholder,
  disabled,
  required,
  icon,
  helpText,
}: FormInputProps) {
  return (
    <div>
      <label className="block text-neutral-700 mb-2">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">
            {icon}
          </div>
        )}
        <input
          type={type}
          {...register(name)}
          className={`w-full ${icon ? "pl-10" : "pl-4"} pr-4 py-3 border ${
            error
              ? "border-error focus:ring-error"
              : "border-neutral-300 focus:ring-brand-primary"
          } rounded-lg focus:ring-2 focus:border-transparent transition-colors ${
            disabled ? "bg-neutral-50 cursor-not-allowed" : ""
          }`}
          placeholder={placeholder}
          disabled={disabled}
        />
      </div>
      {error && <p className="text-error mt-1 text-sm">{error.message}</p>}
      {helpText && !error && (
        <p className="text-neutral-500 mt-1 text-sm">{helpText}</p>
      )}
    </div>
  );
}
