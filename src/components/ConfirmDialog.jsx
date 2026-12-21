import { useEffect, useRef } from 'react';

/**
 * Accessible confirmation using the native <dialog>: focus is trapped while open
 * and returned to the trigger when it closes.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      returnFocus.current = document.activeElement;
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
      returnFocus.current?.focus?.();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="w-[min(92vw,420px)] rounded-2xl border border-line p-0 bg-surface text-ink backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-4 p-6">
        <h2 id="confirm-title" className="font-display text-xl font-semibold">
          {title}
        </h2>
        <div className="text-[15px] text-muted">{children}</div>
        <div className="flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
