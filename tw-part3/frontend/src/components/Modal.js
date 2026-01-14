import React, { useState } from 'react';
import '../styles/Modal.css';

function Modal({ title, children, onClose, onSubmit, submitText = 'Submit' }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          {onSubmit && (
            <button className="btn-submit" onClick={onSubmit}>{submitText}</button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Modal;
