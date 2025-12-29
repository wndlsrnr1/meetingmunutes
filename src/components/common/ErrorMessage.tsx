interface ErrorMessageProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorMessage({ 
  message = '데이터를 불러오는데 실패했습니다.',
  onRetry
}: ErrorMessageProps) {
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
      <p className="text-red-600">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 text-indigo-600 hover:underline"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
