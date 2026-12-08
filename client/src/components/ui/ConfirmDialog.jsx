import Modal from './Modal';
import Button from './Button';

export default function ConfirmDialog({ open, onClose, onConfirm, title, text, confirmText = 'Tasdiqlash', variant = 'primary', loading, children, confirmDisabled }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      dismissable={false}
      footer={(
        <>
          <Button variant="ghost" onClick={onClose}>Bekor qilish</Button>
          <Button variant={variant} onClick={onConfirm} loading={loading} disabled={confirmDisabled} data-autofocus>{confirmText}</Button>
        </>
      )}
    >
      {text && <p className="text-saroy-muted">{text}</p>}
      {children}
    </Modal>
  );
}
