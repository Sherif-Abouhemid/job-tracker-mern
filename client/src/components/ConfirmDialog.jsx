import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

// "Are you sure?" box (used instead of window.confirm())
const ConfirmDialog = ({ open, title, text, confirmLabel = 'Delete', onConfirm, onCancel }) => {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-900/30 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
        </span>
        <p className="muted text-sm pt-2">{text}</p>
      </div>
      <div className="flex justify-end gap-2 mt-6">
        <button onClick={onCancel} className="btn-secondary">Cancel</button>
        <button onClick={onConfirm} className="btn-danger">{confirmLabel}</button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
