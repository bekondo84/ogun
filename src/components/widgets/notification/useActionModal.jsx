import { useCallback, useState } from "react";
import ActionModal from "./ActionModal";

export function useActionModal() {
    const [modalState, setModalState] = useState({
        isOpen: false,
        metadata : null,
        formData : null,
        toast : null,
        viewMode: null,
        plugin: null,
        operationType: null,
        resolveFn: null,
    });

    const showModal = useCallback((options) => {
    return new Promise((resolve) => {
          setModalState({
            isOpen: true,
            metadata: options.metadata,
            formData: options.formData,
            toast : options.toast,
            viewMode: options.viewMode,
            plugin:options.plugin,
            operationType:options.operationType,
            disabled: options.disabled
          });
     });
    }, []);

    const handleSave = () => {
    modalState.resolveFn?.(true);
    setModalState((prev) => ({ ...prev, isOpen: false, resolveFn: null }));
  };

  const handleCancel = () => {
    modalState.resolveFn?.(false);
    setModalState((prev) => ({ ...prev, isOpen: false, resolveFn: null }));
    //console.log ('useActionModal.handleCancel ----------------------- '+JSON.stringify(modalState.formData))
  };

  const ModalComponent = (
     <ActionModal
        isOpen={modalState.isOpen}
        metadata={modalState.metadata}
        formData={modalState.formData}
        toast={modalState.toast}
        onClose={handleCancel}
        onSave={handleSave}
        viewMode={modalState.viewMode}
        plugin={modalState.plugin}
        operationType={modalState.operationType}
     >
        {modalState.children}
     </ActionModal>
  );
  return [showModal, ModalComponent];
}