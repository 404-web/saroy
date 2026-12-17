import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Settings2 } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { Card, CardHeader } from '../../components/ui/Card';
import Logo from '../../components/layout/Logo';
import { useSettingsQuery, useUpdateSettingsMutation } from '../../features/settings/settingsApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const FIELDS = ['restaurantName', 'slogan', 'phone', 'address', 'serviceFeePercent'];
const toForm = (d) => Object.fromEntries(FIELDS.map((k) => [k, String(d[k] ?? '')]));

// White-label: the buyer puts their own name, slogan, contacts and service fee — no code changes.
export default function DirectorSettings() {
  useDocumentTitle('Sozlamalar');
  const { data } = useSettingsQuery();
  const [save, { isLoading }] = useUpdateSettingsMutation();
  const [f, setF] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (data && !f) setF(toForm(data));
  }, [data, f]);

  if (!f) return <div className="p-6 text-saroy-muted">Yuklanmoqda…</div>;
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const dirty = FIELDS.some((k) => String(data[k] ?? '') !== f[k]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const saved = await save({ ...f, serviceFeePercent: Number(f.serviceFeePercent) }).unwrap();
      toast.success('Sozlamalar saqlandi — hamma ekranlarda yangilandi');
      setF(toForm(saved)); // what the server stored (trimmed), not the stale cache
    } catch (err) {
      setErrors(err?.data?.error?.fields ?? {});
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 lg:flex-row lg:items-start">
      <Card className="flex-1">
        <CardHeader icon={Settings2} title="Restoran sozlamalari" subtitle="Nom, shior, aloqa va xizmat haqi — menyu, chek va saytning hamma joyida o'zgaradi." />
        <form onSubmit={submit} className="mt-4 grid gap-4 sm:grid-cols-2" noValidate>
          <Input label="Restoran nomi" value={f.restaurantName} maxLength={40} onChange={(e) => set('restaurantName', e.target.value)} error={errors.restaurantName} required />
          <Input label="Xizmat haqi, % (0–25)" inputMode="numeric" value={f.serviceFeePercent} onChange={(e) => set('serviceFeePercent', e.target.value.replace(/\D/g, '').slice(0, 2))} error={errors.serviceFeePercent}
            helper="Faqat restoranda ovqatlanishga qo'shiladi, olib ketishga emas" />
          <Input className="sm:col-span-2" label="Shior" value={f.slogan} maxLength={80} onChange={(e) => set('slogan', e.target.value)} error={errors.slogan} />
          <Input label="Telefon" value={f.phone} maxLength={30} onChange={(e) => set('phone', e.target.value)} error={errors.phone} />
          <Input label="Manzil" value={f.address} maxLength={120} onChange={(e) => set('address', e.target.value)} error={errors.address} />
          <div className="sm:col-span-2">
            <Button type="submit" icon={Save} loading={isLoading} disabled={!dirty}>Saqlash</Button>
          </div>
        </form>
      </Card>
      <Card className="lg:w-80">
        <p className="caption mb-4">Ko'rinishi</p>
        <Logo size="md" to={null} />
        <p className="mt-3 font-display text-lg italic text-saroy-goldLt">{data.slogan}</p>
        <p className="mt-3 text-sm text-saroy-muted">{data.address}</p>
        <p className="text-sm text-saroy-muted">{data.phone}</p>
        <p className="mt-3 text-sm">Xizmat haqi: <b className="text-saroy-gold">{data.serviceFeePercent}%</b></p>
      </Card>
    </div>
  );
}
