import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import clsx from 'clsx';

const FOCUSABLE = 'a[href],button:not([disabled]),textarea,input:not([disabled]),select,[tabindex]:not([tabindex="-1"])';

// Focus-trapped dialog. dismissable=false for payment/confirm dialogs (no outside-click close).
export function useFocusTrap(open, ref, onClose, escClose = true) {
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const el = ref.current;
    const first = el?.querySelector('[data-autofocus]') ?? el?.querySelector(FOCUSABLE);
    first?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && escClose) { e.stopPropagation(); onClose?.(); }
      if (e.key !== 'Tab' || !el) return;
      const nodes = [...el.querySelectorAll(FOCUSABLE)];
      if (!nodes.length) return;
      const [f, l] = [nodes[0], nodes[nodes.length - 1]];
      if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l.focus(); }
      else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, ref, onClose, escClose]);
}

export default function Modal({ open, onClose, title, children, footer, size = 'md', dismissable = true, className }) {
  const ref = useRef(null);
  useFocusTrap(open, ref, onClose, true);
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={dismissable ? onClose : undefined} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.22 }}
            className={clsx('relative flex max-h-[92vh] w-full flex-col rounded-t-modal border border-saroy-line bg-saroy-coal shadow-card sm:rounded-modal', widths[size], className)}
          >
            {title && (
              <div className="flex items-center justify-between gap-4 border-b border-saroy-line px-6 py-4">
                <h2 className="font-display text-h4">{title}</h2>
                <button type="button" onClick={onClose} aria-label="Yopish" className="rounded-ctl p-2 text-saroy-muted hover:bg-white/5 hover:text-saroy-cream">
                  <X className="h-5 w-5" />
                </button>
              </div>
            )}
            <div className="overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-saroy-line px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
