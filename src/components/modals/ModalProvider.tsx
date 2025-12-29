import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { CustomAlert } from './CustomAlert';
import { CustomConfirm } from './CustomConfirm';
import { registerAlertHandlers } from '../../utils/alertService';

interface ModalContextType {
  showAlert: (message: string) => Promise<void>;
  showConfirm: (message: string) => Promise<boolean>;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within ModalProvider');
  }
  return context;
}

interface ModalState {
  type: 'alert' | 'confirm' | null;
  message: string;
  resolve?: (value: any) => void;
}

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modalState, setModalState] = useState<ModalState>({
    type: null,
    message: '',
  });

  const showAlert = useCallback((message: string): Promise<void> => {
    return new Promise((resolve) => {
      setModalState({
        type: 'alert',
        message,
        resolve,
      });
    });
  }, []);

  const showConfirm = useCallback((message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setModalState({
        type: 'confirm',
        message,
        resolve,
      });
    });
  }, []);

  // alertService에 핸들러 등록
  useEffect(() => {
    registerAlertHandlers(showAlert, showConfirm);
  }, [showAlert, showConfirm]);

  const handleAlertClose = () => {
    if (modalState.resolve) {
      modalState.resolve(undefined);
    }
    setModalState({ type: null, message: '' });
  };

  const handleConfirmConfirm = () => {
    if (modalState.resolve) {
      modalState.resolve(true);
    }
    setModalState({ type: null, message: '' });
  };

  const handleConfirmCancel = () => {
    if (modalState.resolve) {
      modalState.resolve(false);
    }
    setModalState({ type: null, message: '' });
  };

  return (
    <ModalContext.Provider value={{ showAlert, showConfirm }}>
      {children}
      {modalState.type === 'alert' && (
        <CustomAlert
          message={modalState.message}
          onClose={handleAlertClose}
        />
      )}
      {modalState.type === 'confirm' && (
        <CustomConfirm
          message={modalState.message}
          onConfirm={handleConfirmConfirm}
          onCancel={handleConfirmCancel}
        />
      )}
    </ModalContext.Provider>
  );
}