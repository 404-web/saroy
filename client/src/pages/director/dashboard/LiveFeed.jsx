import { useSelector } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, BadgeCheck, Sparkles, Trophy, XCircle, RefreshCw } from 'lucide-react';
import { timeAgo } from '../../../utils/formatDate';
import { useNow } from '../../../hooks/useNow';

const ICONS = { order: Sparkles, status: RefreshCw, payment: BadgeCheck, points: Trophy, cancel: XCircle };
const TONES = { order: 'text-saroy-gold', status: 'text-[#9CC1E2]', payment: 'text-[#8BC497]', points: 'text-saroy-goldLt', cancel: 'text-[#E58C76]' };

export default function LiveFeed() {
  const feed = useSelector((s) => s.notifications.feed);
  const now = useNow(15000);
  return (
    <div className="card sticky top-6 flex max-h-[calc(100vh-200px)] flex-col p-5">
      <h3 className="mb-4 flex items-center gap-2 font-display text-h4"><Activity className="h-5 w-5 text-saroy-gold" />Jonli lenta<span className="ml-auto h-2.5 w-2.5 animate-pulse rounded-full bg-saroy-olive" aria-hidden /></h3>
      {!feed.length && <p className="py-10 text-center text-sm text-saroy-muted">Hodisalar shu yerda real vaqtda paydo bo'ladi. Taqdimot rejimida simulyatsiyani yoqib ko'ring.</p>}
      <ol className="flex flex-col gap-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {feed.map((f) => {
            const Icon = ICONS[f.kind] ?? Activity;
            return (
              <motion.li key={f.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex gap-3 border-b border-saroy-line/60 pb-3 last:border-0">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${TONES[f.kind] ?? ''}`} aria-hidden />
                <div className="min-w-0"><p className="text-sm leading-snug">{f.text}</p><p className="text-[11px] text-saroy-muted">{timeAgo(f.at, now)}</p></div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ol>
    </div>
  );
}
