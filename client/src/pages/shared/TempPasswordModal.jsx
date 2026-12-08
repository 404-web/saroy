import { useState } from 'react';
import { Check, Copy, KeyRound } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

// Shows a generated password exactly once.
export default function TempPasswordModal({ data, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(data.password); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setCopied(false); }
  };
  return (
    <Modal open={Boolean(data)} onClose={onClose} size="sm" title="Vaqtinchalik parol" footer={<Button onClick={onClose}>Tushunarli</Button>}>
      {data && (
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><KeyRound className="h-7 w-7" /></span>
          <p><b>{data.name}</b> uchun akkaunt tayyor. Telefon: <span className="tabular">{data.phone}</span></p>
          <div className="flex w-full items-center gap-2 rounded-ctl border border-saroy-gold/50 bg-saroy-wood p-3">
            <code className="flex-1 font-mono text-2xl tracking-widest text-saroy-gold">{data.password}</code>
            <Button size="sm" variant="secondary" icon={copied ? Check : Copy} onClick={copy}>{copied ? 'Nusxa olindi' : 'Nusxa olish'}</Button>
          </div>
          <p className="text-sm text-saroy-muted">Bu parol faqat hozir ko'rsatiladi. Xodimga bering — u kirgandan keyin profilida o'zgartiradi.</p>
        </div>
      )}
    </Modal>
  );
}
