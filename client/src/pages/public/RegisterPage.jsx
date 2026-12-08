import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Lock, User, UserPlus } from 'lucide-react';
import AuthShell from './auth/AuthShell';
import PhoneInput, { toE164 } from './auth/PhoneInput';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useRegisterMutation } from '../../features/auth/authApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { roleHome } from '../../utils/roleHome';
import { uz } from '../../locales/uz';

export default function RegisterPage() {
  useDocumentTitle(uz.auth.register);
  const user = useSelector((s) => s.auth.user);
  const [params] = useSearchParams();
  const next = params.get('keyin');
  const navigate = useNavigate();
  const [f, setF] = useState({ fullName: '', phone: '', password: '', confirm: '', agree: false });
  const [errors, setErrors] = useState({});
  const [register, { isLoading }] = useRegisterMutation();
  if (user) return <Navigate to={roleHome(user.role)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.fullName.trim().length < 2) errs.fullName = 'Ismni kiriting';
    if (toE164(f.phone).length !== 13) errs.phone = "Telefon raqami to'liq emas";
    if (f.password.length < 6) errs.password = "Parol kamida 6 ta belgidan iborat bo'lsin";
    if (f.password !== f.confirm) errs.confirm = uz.auth.mismatch;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      await register({ fullName: f.fullName.trim(), phone: toE164(f.phone), password: f.password }).unwrap();
      navigate(next && next.startsWith('/') && !next.startsWith('//') ? next : '/menyu', { replace: true });
    } catch (err) {
      setErrors({ form: errMsg(err) });
    }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <AuthShell>
      <h1 className="mb-8 font-display text-h1">{uz.auth.register}</h1>
      <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
        <Input label={uz.auth.fullName} icon={User} autoComplete="name" value={f.fullName} onChange={set('fullName')} error={errors.fullName} required />
        <PhoneInput value={f.phone} onChange={(v) => setF({ ...f, phone: v })} error={errors.phone} />
        <Input label={uz.auth.password} icon={Lock} type="password" autoComplete="new-password" helper="Kamida 6 ta belgi" value={f.password} onChange={set('password')} error={errors.password} required />
        <Input label={uz.auth.passwordConfirm} icon={Lock} type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} error={errors.confirm} required />
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} className="mt-0.5 h-5 w-5 rounded border-saroy-line bg-saroy-wood text-saroy-gold focus:ring-saroy-gold" />
          {uz.auth.understand}
        </label>
        {errors.form && <p role="alert" className="rounded-ctl border border-saroy-terra/50 bg-saroy-terra/10 px-4 py-3 text-sm text-[#E58C76]">{errors.form}</p>}
        <Button type="submit" size="lg" full icon={UserPlus} loading={isLoading} disabled={!f.agree}>{uz.auth.register}</Button>
      </form>
      <p className="mt-4 text-center text-sm text-saroy-muted">{uz.auth.haveAccount} <Link to="/kirish" className="text-saroy-gold hover:underline">{uz.auth.login}</Link></p>
    </AuthShell>
  );
}
