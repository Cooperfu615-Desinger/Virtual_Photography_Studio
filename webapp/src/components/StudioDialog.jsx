import { useLayoutEffect, useRef } from 'react';

// Native modal supplies inert background, keyboard containment and focus restoration.
export default function StudioDialog({ label, onClose, children, className = '' }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    dialog.querySelector('[data-initial-focus]')?.focus();
    return () => { dialog.close(); opener?.focus(); };
  }, []);
  return (
    <dialog ref={ref} aria-label={label} className={`modal-panel studio-dialog ${className}`}
      onKeyDown={event => {
        if (event.key !== 'Tab') return;
        const items = [...event.currentTarget.querySelectorAll('button:enabled, textarea:enabled, input:enabled, a[href], select:enabled')]
          .filter(node => node.tabIndex >= 0 && node.getClientRects().length);
        const edge = event.shiftKey ? items[0] : items.at(-1);
        if (event.target === edge) {
          event.preventDefault();
          (event.shiftKey ? items.at(-1) : items[0])?.focus();
        }
      }}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => {
        if (event.target !== ref.current) return;
        const r = event.target.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onClose();
      }}>
      {children}
    </dialog>
  );
}
