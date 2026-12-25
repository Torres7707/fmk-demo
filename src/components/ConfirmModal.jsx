import React, { useState } from 'react';

export default function ConfirmModal(props) {
  const {
    open,
    title,
    message,
    danger,
    requireReason,
    confirmLabel,
    cancelLabel,
  } = props;
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError('A reason is required before continuing.');
      return;
    }
    setError('');
    props.onConfirm(reason);
    setReason('');
  };

  const handleCancel = () => {
    setError('');
    setReason('');
    props.onCancel();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <header className="modal-header">
          <h3>{title || 'Please confirm'}</h3>
          <button type="button" className="modal-close" onClick={handleCancel}>
            ×
          </button>
        </header>

        <div className="modal-body">
          <p>{message || 'Are you sure you want to proceed?' || ''}</p>
          {danger && <p className="warning">This action is destructive and cannot be undone.</p>}

          {requireReason && (
            <label className="reason-field">
              Reason
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why you are making this change"
                rows={3}
              />
            </label>
          )}

          {error && <p className="error-text">{error}</p>}
        </div>

        <footer className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={props.onCancel}>
            {cancelLabel || 'Cancel'}
          </button>
          <button
            type="button"
            className={danger ? 'btn btn-danger' : 'btn btn-primary'}
            onClick={handleConfirm}
          >
            {confirmLabel || 'Confirm'}
          </button>
          {requireReason && !reason.trim() && (
            <span className="hint">Reason required</span>
          )}
        </footer>
      </div>
    </div>
  );
}
