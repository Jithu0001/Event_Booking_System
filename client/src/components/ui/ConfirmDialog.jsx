import Modal from "./Modal";
import Button from "./Button";

export default function ConfirmDialog({ open, onCancel, onConfirm, title, children, confirmLabel = "Confirm", cancelLabel = "Keep it", tone = "primary", loading = false }) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onCancel}
      dismissible={!loading}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading}>{cancelLabel}</Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-ink-soft">{children}</div>
    </Modal>
  );
}
