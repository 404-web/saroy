import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChefHat, Crown, Eye, EyeOff, HandPlatter, Lock, LogIn, User, UserCog } from 'lucide-react';
import AuthShell from './auth/AuthShell';
import PhoneInput, { formatPhone, toE164 } from './auth/PhoneInput';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useLoginMutation } from '../../features/auth/authApi';
import { errMsg } from '../../app/api';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { roleHome } from '../../utils/roleHome';
import { uz } from '../../locales/uz';

const DEMO = [
  { role: 'DIRECTOR', icon: Crown, phone: '+998900000001', password: 'direktor123' },
  { role: 'MANAGER', icon: UserCog, phone: '+998900000002', password: 'menejer123' },
  { role: 'CHEF', icon: ChefHat, phone: '+998900000003', password: 'oshpaz123' },
  { role: 'WAITER', icon: HandPlatter, phone: '+998900000005', password: 'afitsant123' },
  { role: 'CUSTOMER', icon: User, phone: '+998900000010', password: 'mijoz123' },
];

export default function LoginPage() {
  useDocumentTitle(uz.auth.login);
  const user = useSelector((s) => s.auth.user);
  const [params] = useSearchParams();
  const next = params.get('keyin');
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [login, { isLoading }] = useLoginMutation();
  const [demoRole, setDemoRole] = useState(null);

  if (user) return <Navigate to={next || roleHome(user.role)} replace />;

  const go = async (p, pw) => {
    setError('');
    try {
      const { user: u } = await login({ phone: p, password: pw }).unwrap();
      const safeNext = next && next.startsWith('/') && !next.startsWith('//') ? next : null;
      navigate(u.role === 'CUSTOMER' ? safeNext || '/menyu' : safeNext && !safeNext.startsWith('/savat') ? safeNext : roleHome(u.role), { replace: true });
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setDemoRole(null);
    }
  };

  return (
    <AuthShell>
      <h1 className="font-display text-h1">{uz.auth.welcome}</h1>
      <p className="mb-8 mt-2 text-saroy-muted">{uz.brand.title}</p>
      <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); go(toE164(phone), password); }} noValidate>
        <PhoneInput value={phone} onChange={setPhone} />
        <Input
          label={uz.auth.password}
          icon={Lock}
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          right={<button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? uz.auth.hide : uz.auth.show} className="rounded p-2 text-saroy-muted hover:text-saroy-cream">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
        />
        {error && <p role="alert" className="rounded-ctl border border-saroy-terra/50 bg-saroy-terra/10 px-4 py-3 text-sm text-[#E58C76]">{error}</p>}
        <Button type="submit" size="lg" full icon={LogIn} loading={isLoading && !demoRole} disabled={phone.replace(/\D/g, '').length < 12 || !password}>{uz.auth.login}</Button>
      </form>
      <p className="mt-4 text-center text-sm text-saroy-muted">{uz.auth.noAccount} <Link to={`/royxatdan-otish${next ? `?keyin=${encodeURIComponent(next)}` : ''}`} className="text-saroy-gold hover:underline">{uz.auth.register}</Link></p>

      <div className="mt-8 rounded-card border border-saroy-gold/30 bg-saroy-gold/5 p-5">
        <h2 className="font-display text-h4">{uz.auth.demo}</h2>
        <p className="mb-4 text-sm text-saroy-muted">{uz.auth.demoText}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {DEMO.map((d) => (
            <Button key={d.role} variant="dark" size="md" icon={d.icon} loading={demoRole === d.role}
              onClick={() => { setDemoRole(d.role); setPhone(formatPhone(d.phone)); setPassword(d.password); go(d.phone, d.password); }}>
              {uz.roles[d.role]}
            </Button>
          ))}
        </div>
      </div>
      <p className="mt-6 text-center"><Link to="/" className="text-sm text-saroy-muted hover:text-saroy-gold">← {uz.common.goHome}</Link></p>
    </AuthShell>
  );
}
