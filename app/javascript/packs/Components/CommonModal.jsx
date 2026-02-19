import React, { useRef, useEffect, forwardRef } from "react";
import { Modal } from "@shopify/polaris";

const CommonModal = forwardRef(
  (
    { open, onClose, title, primaryActionContent, primaryAction, children },
    ref
  ) => {
    const modalRef = useRef(null);

    useEffect(() => {
      if (open) {
        modalRef.current && modalRef.current.focus();
      }
    }, [open]);

    return (
      <Modal
        open={open}
        onClose={onClose}
        title={title}
        primaryAction={{
          content: primaryActionContent,
          onAction: primaryAction,
        }}
      >
        <Modal.Section>
          <div ref={modalRef} tabIndex={-1}>
            {children}
          </div>
        </Modal.Section>
      </Modal>
    );
  }
);

export default CommonModal;
