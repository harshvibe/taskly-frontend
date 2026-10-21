import Button from './Button'
import Modal from './Modal'

export default function ConfirmDialog({ open, title, description, confirmLabel, pending, onConfirm, onCancel }) {
  return (
    <Modal open={open} onClose={pending ? () => {} : onCancel} title={title} description={description} size="sm">
      <div className="flex flex-col-reverse gap-2 px-5 pt-6 pb-5 sm:flex-row sm:justify-end sm:px-7 sm:pb-6">
        <Button variant="secondary" onClick={onCancel} disabled={pending} data-autofocus>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={pending}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
