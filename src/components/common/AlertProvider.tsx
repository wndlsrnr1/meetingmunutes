import { useEffect, useState, useCallback } from 'react';
import { registerAlertHandler, AlertOptions } from '../../utils/alertService';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [alertState, setAlertState] = useState<AlertOptions & { isOpen: boolean }>({
    isOpen: false,
    type: 'alert',
    message: '',
    title: undefined,
  });
  const [resolver, setResolver] = useState<((value: boolean) => void) | null>(null);

  const showAlert = useCallback((options: AlertOptions): Promise<boolean | void> => {
    return new Promise((resolve) => {
      setAlertState({
        isOpen: true,
        ...options,
      });
      setResolver(() => resolve);
    });
  }, []);

  const handleConfirm = useCallback(() => {
    if (resolver) {
      resolver(true);
      setResolver(null);
    }
    setAlertState((prev) => ({ ...prev, isOpen: false }));
  }, [resolver]);

  const handleCancel = useCallback(() => {
    if (resolver) {
      resolver(false);
      setResolver(null);
    }
    setAlertState((prev) => ({ ...prev, isOpen: false }));
  }, [resolver]);

  useEffect(() => {
    registerAlertHandler(showAlert);
    return () => registerAlertHandler(null);
  }, [showAlert]);

  return (
    <>
      {children}
      <AlertDialog open={alertState.isOpen} onOpenChange={(open) => !open && handleCancel()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{alertState.title || '알림'}</AlertDialogTitle>
            <AlertDialogDescription>{alertState.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {alertState.type === 'confirm' && (
              <AlertDialogCancel onClick={handleCancel}>취소</AlertDialogCancel>
            )}
            <AlertDialogAction onClick={handleConfirm}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
