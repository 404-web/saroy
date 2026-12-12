import { useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Plus, Printer, QrCode, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { SkeletonList } from '../../components/ui/Skeleton';
import Logo from '../../components/layout/Logo';
import { useCreateTableMutation, useDeleteTableMutation, useTablesQuery, useUpdateTableMutation } from '../../features/menu/menuApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { ZONES } from '../../components/menu/zones';
import { formatTime } from '../../utils/formatDate';

const qrUrl = (t) => `${window.location.origin}/stol/${t.qrToken}`;
const STATUS = { FREE: ['olive', "Bo'sh"], OCCUPIED: ['amber', 'Band'], RESERVED: ['muted', 'Bron'] };

function QrCard({ t }) {
  return (
    <div className="flex w-[300px] flex-col items-center gap-3 rounded-card border border-[#D9CDB8] bg-saroy-paper p-6 text-[#2A211B]">
      <Logo size="sm" to={null} />
      <div className="font-display text-4xl">{t.number}-stol</div>
      <QRCodeSVG value={qrUrl(t)} size={180} bgColor="#FBF8F2" fgColor="#2A211B" />
      <p className="text-center text-sm">Telefoningiz kamerasi bilan skanerlang</p>
      <p className="text-xs text-[#7A6F60]">{t.zone} · {t.seats} kishilik</p>
    </div>
  );
}

export default function ManagerTables() {
  useDocumentTitle('Stollar');
  const { data = [], isLoading } = useTablesQuery();
  const [qr, setQr] = useState(null);
  const [all, setAll] = useState(false);
  const [form, setForm] = useState(null);
  const [del, setDel] = useState(null);
  const [create, { isLoading: creating }] = useCreateTableMutation();
  const [update, { isLoading: updating }] = useUpdateTableMutation();
  const [remove, { isLoading: removing }] = useDeleteTableMutation();

  const save = async () => {
    const body = { number: Number(form.number), seats: Number(form.seats), zone: form.zone };
    try {
      if (form.id) await update({ id: form.id, body }).unwrap(); else await create(body).unwrap();
      toast.success('Saqlandi'); setForm(null);
    } catch (e) { toast.error(errMsg(e)); }
  };

  const printOnly = (id) => {
    document.body.dataset.print = id;
    window.print();
    delete document.body.dataset.print;
  };

  const columns = [
    { key: 'number', header: 'Stol', render: (t) => <b className="font-display text-lg">{t.number}</b> },
    { key: 'zone', header: 'Zona' },
    { key: 'seats', header: "O'rindiq", align: 'right' },
    { key: 'status', header: 'Holat', render: (t) => <Badge tone={STATUS[t.status][0]}>{STATUS[t.status][1]}</Badge> },
    { key: 'res', header: 'Yaqin bron', render: (t) => (t.upcomingReservation ? <span className="text-sm"><b className="tabular">{formatTime(t.upcomingReservation.startsAt)}</b> · {t.upcomingReservation.guestName}</span> : '—') },
    { key: 'orders', header: 'Faol buyurtma', render: (t) => (t.orders.length ? t.orders.map((o) => o.code).join(', ') : '—') },
    {
      key: 'actions', header: '', render: (t) => (
        <div className="flex justify-end gap-1">
          <Button size="sm" variant="secondary" icon={QrCode} onClick={() => setQr(t)}>QR kod</Button>
          <IconButton size="sm" icon={Pencil} label={`${t.number}-stolni tahrirlash`} onClick={() => setForm({ ...t })} />
          <IconButton size="sm" icon={Trash2} label={`${t.number}-stolni o'chirish`} onClick={() => setDel(t)} />
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5 p-4 md:p-6">
      <div className="no-print flex flex-wrap justify-end gap-2">
        <Button variant="secondary" icon={Printer} onClick={() => setAll(true)}>Barcha QR kodlarni chop etish</Button>
        <Button icon={Plus} onClick={() => setForm({ number: (Math.max(0, ...data.map((t) => t.number)) + 1), seats: 4, zone: ZONES[0] })}>Yangi stol</Button>
      </div>
      <div className="no-print">{isLoading ? <SkeletonList rows={6} className="h-12" /> : <Table columns={columns} rows={data} caption="Stollar" />}</div>

      <Modal open={Boolean(qr)} onClose={() => setQr(null)} title={qr ? `${qr.number}-stol QR kodi` : ''} footer={<Button icon={Printer} onClick={() => printOnly('one')}>Chop etish</Button>}>
        {qr && <div className="flex justify-center" data-print-target="one"><QrCard t={qr} /></div>}
        {qr && <p className="mt-3 break-all text-center text-xs text-saroy-muted">{qrUrl(qr)}</p>}
      </Modal>
      <Modal open={all} onClose={() => setAll(false)} size="xl" title="Barcha QR kodlar (A4)" footer={<Button icon={Printer} onClick={() => printOnly('all')}>Chop etish</Button>}>
        <div className="flex flex-wrap justify-center gap-4" data-print-target="all">{data.map((t) => <QrCard key={t.id} t={t} />)}</div>
      </Modal>
      <Modal open={Boolean(form)} onClose={() => setForm(null)} size="sm" title={form?.id ? 'Stolni tahrirlash' : 'Yangi stol'} footer={<><Button variant="ghost" onClick={() => setForm(null)}>Bekor qilish</Button><Button loading={creating || updating} onClick={save}>Saqlash</Button></>}>
        {form && (
          <div className="flex flex-col gap-4">
            <Input type="number" label="Stol raqami" min={1} value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
            <Input type="number" label="O'rindiqlar soni" min={1} max={30} value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} />
            <Select label="Zona" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })}>{ZONES.map((z) => <option key={z}>{z}</option>)}</Select>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} variant="danger" loading={removing} title={`${del?.number}-stol o'chirilsinmi?`} text="Buyurtmalar tarixi bor stolni o'chirib bo'lmaydi." confirmText="O'chirish"
        onConfirm={async () => { try { await remove(del.id).unwrap(); toast.success("O'chirildi"); setDel(null); } catch (e) { toast.error(errMsg(e)); setDel(null); } }} />
    </div>
  );
}
