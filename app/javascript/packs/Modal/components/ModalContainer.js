import React from "react";
import ReactDOM from "react-dom";
import "./css/ModalContainer.css"; // Assume you have some basic CSS for the modal

const ModalContainer = ({ children, onClose }) => {
  const modalRoot = document.getElementById("modal-root") || document.body;

  // Render the modal into a portal
  return ReactDOM.createPortal(
    <div className="modal-overlay">{children}</div>,

    modalRoot
  );
};

export default ModalContainer;
