import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import clsx from 'clsx';
import IconButton from '../ui/IconButton';
import { useNotificationsQuery, useReadAllMutation, useReadOneMutation } from '../../features/notifications/notificationsApi';
import { timeAgo } from '../../utils/formatDate';
import { uz } from '../../locales/uz';

export default function NotificationBell({ align = 'right' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const unread = useSelector((s) => s.notifications.unread);
  const { data } = useNotificationsQuery();
  const [readAll] = useReadAllMutation();
  const [readOne] = useReadOneMutation();

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);

  const go = (n) => {
    if (!n.isRead) readOne(n.id);
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="relative" ref={ref}>
      <IconButton icon={Bell} label={uz.common.notifications} badge={unread} onClick={() => setOpen((v) => !v)} aria-expanded={open} />
      {open && (
        <div className={clsx('absolute z-50 mt-2 w-[min(92vw,380px)] overflow-hidden rounded-card border border-saroy-line bg-saroy-coal shadow-card', align === 'right' ? 'right-0' : 'left-0')}>
          <div className="flex items-center justify-between border-b border-saroy-line px-4 py-3">
            <span className="font-display text-h4">{uz.common.notifications}</span>
            <button type="button" onClick={() => readAll()} className="inline-flex items-center gap-1 text-xs text-saroy-gold hover:underline disabled:opacity-40" disabled={!unread}>
              <CheckCheck className="h-4 w-4" /> {uz.common.markAllRead}
            </button>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto">
            {!data?.items?.length && <li className="px-4 py-10 text-center text-sm text-saroy-muted">{uz.common.noNotifications}</li>}
            {data?.items?.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => go(n)} className="flex w-full gap-3 border-b border-saroy-line/60 px-4 py-3 text-left hover:bg-white/[.03]">
                  <span className={clsx('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-saroy-gold')} aria-hidden />
                  <span className="flex min-w-0 flex-col">
                    <span className={clsx('text-sm', n.isRead ? 'text-saroy-muted' : 'font-semibold text-saroy-cream')}>{n.title}</span>
                    <span className="truncate text-xs text-saroy-muted">{n.body}</span>
                    <span className="mt-0.5 text-[11px] text-saroy-muted/70">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
