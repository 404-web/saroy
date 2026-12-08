import { motion } from 'framer-motion';
import clsx from 'clsx';
import { CARD_GRADIENTS } from './cardUtils';

export default function CreditCard3D({ number, holder, expiry, cvv, type, flipped, shake }) {
  const mask = '•••• •••• •••• ••••';
  const shown = (number || '') + mask.slice((number || '').length);
  const grad = CARD_GRADIENTS[type] ?? CARD_GRADIENTS.null;
  return (
    <div className={clsx('mx-auto w-full max-w-[380px] [perspective:1200px]', shake && 'animate-shake')} aria-hidden>
      <motion.div className="relative aspect-[1.586] w-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
        <div className={clsx('absolute inset-0 flex flex-col justify-between rounded-[18px] bg-gradient-to-br p-5 text-white shadow-card [backface-visibility:hidden]', grad)}>
          <div className="flex items-start justify-between">
            <div className="h-9 w-12 rounded-md bg-gradient-to-br from-[#E8D08A] to-[#B38F3C] shadow-inner" />
            <span className="rounded-md bg-white/15 px-2 py-0.5 text-xs font-bold tracking-wider">{type ?? 'KARTA'}</span>
          </div>
          <div className="font-mono text-[22px] tracking-[0.12em] tabular sm:text-2xl">{shown}</div>
          <div className="flex items-end justify-between text-xs uppercase">
            <div><div className="text-[10px] opacity-60">Karta egasi</div><div className="max-w-[220px] truncate text-sm font-semibold tracking-wider">{holder || 'ISM FAMILIYA'}</div></div>
            <div className="text-right"><div className="text-[10px] opacity-60">Muddat</div><div className="text-sm font-semibold tabular">{expiry || 'MM/YY'}</div></div>
          </div>
        </div>
        <div className={clsx('absolute inset-0 flex flex-col rounded-[18px] bg-gradient-to-br py-6 text-white shadow-card [backface-visibility:hidden] [transform:rotateY(180deg)]', grad)}>
          <div className="h-11 w-full bg-black/80" />
          <div className="mt-5 flex items-center gap-3 px-5">
            <div className="h-9 flex-1 rounded bg-white/85" />
            <div className="flex h-9 w-16 items-center justify-center rounded bg-white font-mono text-black tabular">{cvv ? '•'.repeat(cvv.length) : 'CVV'}</div>
          </div>
          <p className="mt-auto px-5 text-[10px] opacity-60">Test rejimi — haqiqiy pul yechilmaydi</p>
        </div>
      </motion.div>
    </div>
  );
}
