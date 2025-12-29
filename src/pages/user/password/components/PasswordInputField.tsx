import { Lock, Eye, EyeOff, Check, X } from 'lucide-react';

interface ValidationMessage {
  type: 'success' | 'error';
  text: string;
}

interface PasswordInputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showPassword: boolean;
  onToggleShow: () => void;
  validationMessage?: ValidationMessage;
  required?: boolean;
  minLength?: number;
}

export default function PasswordInputField({
  label,
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
  validationMessage,
  required = true,
  minLength = 8,
}: PasswordInputFieldProps) {
  return (
    <div>
      <label className="block text-gray-700 mb-2">{label}</label>
      <div className="relative">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          placeholder={placeholder}
          required={required}
          minLength={minLength}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          onClick={onToggleShow}
        >
          {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
      </div>
      {validationMessage && (
        <p
          className={`mt-2 flex items-center gap-1 ${
            validationMessage.type === 'success' ? 'text-green-600' : 'text-red-600'
          }`}
        >
          {validationMessage.type === 'success' ? (
            <Check className="w-4 h-4" />
          ) : (
            <X className="w-4 h-4" />
          )}
          {validationMessage.text}
        </p>
      )}
    </div>
  );
}
