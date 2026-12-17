import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, TicketPercent } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Toggle from '../../components/ui/Toggle';
import Table from '../../components/ui/Table';
import ErrorState from '../../components/ui/ErrorState';
import { Card, CardHeader } from '../../components/ui/Card';
import { useCreatePromoMutation, usePromosQuery, useUpdatePromoMutation } from '../../features/settings/settingsApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { formatDate } from '../../utils/formatDate';

const EMPTY = { code: '', kind: 'PERCENT', value: '', minSubtotal: '', maxUses: '', validUntil: '' };

function status(p) {
  if (!p.isActive) return ['O\'chirilgan', 'text-saroy-muted'];
  if (p.validUntil && new Date(p.validUntil) < new Date()) return ['Muddati o\'tgan', 'text-[#E58C76]'];
  if (p.maxUses != null && p.used >= p.maxUses) return ['Limit tugagan', 'text-[#E58C76]'];
  return ['Faol', 'text-[#8BC497]'];
}

export default function ManagerPromos() {
  useDocumentTitle('Promokodlar');
  const { data = [], isLoading, isError, refetch } = usePromosQuery();
  const [create, { isLoading: saving }] = useCreatePromoMutation();
  const [update] = useUpdatePromoMutation();
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      code: f.code.trim(),
      kind: f.kind,
      value: Number(f.value),
      minSubtotal: Number(f.minSubtotal) || 0,
      maxUses: f.maxUses ? Number(f.maxUses) : null,
      // end of the chosen day, Tashkent time
      validUntil: f.validUntil ? `${f.validUntil}T23:59:59+05:00` : null,
    };
    try {
      await create(body).unwrap();
      toast.success(`${body.code.toUpperCase()} yaratildi`);
      setF(EMPTY);
    } catch (err) {
      setErrors(err?.data?.error?.fields ?? {});
      toast.error(errMsg(err));
    }
  };

  const columns = [
    { key: 'code', header: 'Kod', render: (p) => <b className="font-mono tracking-wider text-saroy-gold">{p.code}</b> },
    { key: 'value', header: 'Chegirma', render: (p) => (p.kind === 'PERCENT' ? `${p.value}%` : formatSum(p.value)) },
    { key: 'min', header: 'Minimal buyurtma', render: (p) => (p.minSubtotal ? formatSum(p.minSubtotal) : '—') },
    { key: 'used', header: 'Ishlatildi', align: 'right', render: (p) => <span className="tabular">{p.used}{p.maxUses != null ? ` / ${p.maxUses}` : ''}</span> },
    { key: 'until', header: 'Muddat', render: (p) => (p.validUntil ? formatDate(p.validUntil) : 'Cheksiz') },
    { key: 'status', header: 'Holat', render: (p) => { const [t, c] = status(p); return <span className={c}>{t}</span>; } },
    {
      key: 'active', header: 'Yoqilgan',
      render: (p) => (
        <Toggle
          checked={p.isActive}
          label={`${p.code} — yoqish/o'chirish`}
          onChange={async (v) => {
            try { await update({ id: p.id, isActive: v }).unwrap(); } catch (err) { toast.error(errMsg(err)); }
          }}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <Card>
        <CardHeader icon={TicketPercent} title="Yangi promokod" subtitle="Mijoz savatda kiritadi, chegirmani server hisoblaydi. Xizmat haqi chegirmadan keyingi summaga olinadi." />
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" noValidate>
          <Input label="Kod" placeholder="BAHOR15" value={f.code} maxLength={20} onChange={(e) => set('code', e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))} error={errors.code} required />
          <Select label="Turi" value={f.kind} onChange={(e) => set('kind', e.target.value)}>
            <option value="PERCENT">Foiz (%)</option>
            <option value="FIXED">Summa (so'm)</option>
          </Select>
          <Input label={f.kind === 'PERCENT' ? 'Foiz (1–50)' : "Summa (so'm)"} inputMode="numeric" value={f.value} onChange={(e) => set('value', e.target.value.replace(/\D/g, '').slice(0, 7))} error={errors.value} required />
          <Input label="Minimal buyurtma (ixtiyoriy)" inputMode="numeric" placeholder="0" value={f.minSubtotal} onChange={(e) => set('minSubtotal', e.target.value.replace(/\D/g, '').slice(0, 8))} error={errors.minSubtotal} />
          <Input label="Necha marta (ixtiyoriy)" inputMode="numeric" placeholder="Cheksiz" value={f.maxUses} onChange={(e) => set('maxUses', e.target.value.replace(/\D/g, '').slice(0, 6))} error={errors.maxUses} />
          <Input label="Amal qilish muddati (ixtiyoriy)" type="date" value={f.validUntil} onChange={(e) => set('validUntil', e.target.value)} error={errors.validUntil} />
          <div className="sm:col-span-2 xl:col-span-3">
            <Button type="submit" icon={Plus} loading={saving} disabled={!f.code || !f.value}>Yaratish</Button>
          </div>
        </form>
      </Card>
      {isError ? <ErrorState onRetry={refetch} /> : (
        <Table columns={columns} rows={isLoading ? [] : data} empty={isLoading ? 'Yuklanmoqda…' : "Hali promokod yo'q"} caption="Promokodlar" />
      )}
    </div>
  );
}
