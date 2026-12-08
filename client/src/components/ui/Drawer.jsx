import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import clsx from 'clsx';
import { useFocusTrap } from './Modal';

export default function Drawer({ open, onClose, title, children, footer, side = 'right', width = 'max-w-[440px]', className }) {
  const ref = useRef(null);
  useFocusTrap(open, ref, onClose);
  const from = side === 'right' ? { x: '100%' } : side === 'left' ? { x: '-100%' } : { y: '100%' };
  const pos = side === 'right' ? 'right-0 top-0 h-full' : side === 'left' ? 'left-0 top-0 h-full' : 'bottom-0 left-0 max-h-[85vh] rounded-t-modal';
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[75]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
          <motion.aside
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : undefined}
            initial={from}
            animate={{ x: 0, y: 0 }}
            exit={from}
            transition={{ type: 'tween', duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={clsx('absolute flex w-full flex-col border-saroy-line bg-saroy-coal shadow-card', side === 'bottom' ? 'border-t' : 'border-l', pos, side !== 'bottom' && width, className)}
          >
            <div className="flex items-center justify-between gap-4 border-b border-saroy-line px-5 py-4">
              <h2 className="font-display text-h4">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Yopish" className="rounded-ctl p-2 text-saroy-muted hover:bg-white/5 hover:text-saroy-cream"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer && <div className="border-t border-saroy-line px-5 py-4">{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
