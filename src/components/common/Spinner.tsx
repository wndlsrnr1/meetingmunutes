import { useAppSelector } from '../../store/hooks';

export function Spinner() {
  const { isLoading } = useAppSelector((state) => state.spinner);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="flex flex-col items-center gap-4 rounded-lg bg-white p-8">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600"></div>
      </div>
    </div>
  );
}