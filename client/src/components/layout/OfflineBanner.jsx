import { useSelector } from 'react-redux';
import { WifiOff } from 'lucide-react';
import { uz } from '../../locales/uz';

export default function OfflineBanner() {
  const status = useSelector((s) => s.notifications.socket);
  if (status !== 'offline') return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[90] flex items-center justify-center gap-2 bg-saroy-terra px-4 py-2 text-sm font-medium text-white" role="alert">
      <WifiOff className="h-4 w-4" aria-hidden /> {uz.common.offlineBanner}
    </div>
  );
}
