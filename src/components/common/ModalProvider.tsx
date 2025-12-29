import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { popModal } from '../../store/reducers/modal';
import { Suspense, lazy } from 'react';

export function ModalProvider() {
  const { modalList } = useAppSelector((state) => state.modal);
  const dispatch = useAppDispatch();

  const handleClose = () => {
    dispatch(popModal());
  };

  return (
    <>
      {modalList.map((ModalModule, index) => {
        const LazyModal = lazy(ModalModule);
        return (
          <Suspense key={index} fallback={null}>
            <LazyModal onClose={handleClose} />
          </Suspense>
        );
      })}
    </>
  );
}
