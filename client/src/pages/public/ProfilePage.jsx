import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Heart, Receipt, Wallet } from 'lucide-react';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import StatCard from '../../components/ui/StatCard';
import { useChangePasswordMutation, useUpdateMeMutation } from '../../features/auth/authApi';
import { useMyOrdersQuery } from '../../features/orders/ordersApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { formatSum } from '../../utils/formatSum';
import { uz } from '../../locales/uz';

export default function ProfilePage() {
  useDocumentTitle(uz.profile.title);
  const user = useSelector((s) => s.auth.user);
  const { data: orders = [] } = useMyOrdersQuery();
  const [name, setName] = useState(user.fullName);
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' });
  const [updateMe, { isLoading: saving }] = useUpdateMeMutation();
  const [changePassword, { isLoading: changing }] = useChangePasswordMutation();

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status === 'PAID');
    const counts = new Map();
    for (const o of paid) for (const it of o.items) counts.set(it.menuItem.name, (counts.get(it.menuItem.name) ?? 0) + it.quantity);
    const fav = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';
    return { total: orders.length, spent: paid.reduce((s, o) => s + o.total, 0), fav };
  }, [orders]);

  const saveName = async (e) => {
    e.preventDefault();
    try { await updateMe({ fullName: name }).unwrap(); toast.success(uz.profile.saved); } catch (err) { toast.error(errMsg(err)); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await changePassword(pw).unwrap(); toast.success(uz.profile.passwordChanged); setPw({ oldPassword: '', newPassword: '' }); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <section className="container-x max-w-4xl pb-20 pt-28">
      <div className="mb-8 flex items-center gap-5">
        <Avatar name={user.fullName} src={user.avatarUrl} size="xl" ring />
        <div><h1 className="font-display text-h1">{user.fullName}</h1><p className="text-saroy-muted tabular">{user.phone}</p></div>
      </div>
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Receipt} label={uz.profile.totalOrders} value={stats.total} />
        <div className="card flex flex-col gap-3 p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><Heart className="h-5 w-5" /></span><span className="text-sm text-saroy-muted">{uz.profile.favorite}</span></div><div className="font-display text-xl">{stats.fav}</div></div>
        <StatCard icon={Wallet} label={uz.profile.spent} value={stats.spent} format={formatSum} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <form onSubmit={saveName} className="card flex flex-col gap-4 p-6">
          <h2 className="font-display text-h4">{uz.profile.changeName}</h2>
          <Input label={uz.auth.fullName} value={name} onChange={(e) => setName(e.target.value)} minLength={2} required />
          <Button type="submit" loading={saving} disabled={name.trim().length < 2 || name === user.fullName}>{uz.common.save}</Button>
        </form>
        <form onSubmit={savePw} className="card flex flex-col gap-4 p-6">
          <h2 className="font-display text-h4">{uz.profile.changePassword}</h2>
          <Input type="password" label={uz.profile.oldPassword} autoComplete="current-password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} required />
          <Input type="password" label={uz.profile.newPassword} autoComplete="new-password" helper="Kamida 6 ta belgi" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
          <Button type="submit" loading={changing} disabled={!pw.oldPassword || pw.newPassword.length < 6}>{uz.common.save}</Button>
        </form>
      </div>
    </section>
  );
}
