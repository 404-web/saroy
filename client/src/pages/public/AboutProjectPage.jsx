import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, ChefHat, Crown, HandPlatter, Presentation, User, UserCog } from 'lucide-react';
import SectionTitle from '../../components/ui/SectionTitle';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { uz } from '../../locales/uz';

const ROLES = [
  { key: 'CUSTOMER', icon: User, text: 'Menyu, savat, buyurtma, karta yoki naqd to\'lov, kuzatish va baholash' },
  { key: 'MANAGER', icon: UserCog, text: 'Buyurtmani qabul qiladi, oshxonaga yuboradi, afitsant tayinlaydi, to\'lovlarni ko\'radi' },
  { key: 'CHEF', icon: ChefHat, text: 'Oshxona ekrani: navbat, taymer, taomlarni belgilash, stop-list' },
  { key: 'WAITER', icon: HandPlatter, text: 'Telefon paneli: tayyor taomni yetkazish, to\'lov qabul qilish' },
  { key: 'DIRECTOR', icon: Crown, text: 'Tahlil, ball va reyting, xodimlar, yangi xodim topish, audit' },
];
const STACK = ['React 18', 'Redux Toolkit', 'RTK Query', 'Tailwind CSS', 'Framer Motion', 'Recharts', 'Node.js', 'Express', 'Socket.io', 'Prisma', 'SQLite', 'Zod', 'Vitest'];
const FEATURES = [
  "5 ta rol uchun alohida panel va ruxsatlar tizimi",
  "Real vaqt: buyurtma barcha ekranlarda bir zumda yangilanadi (Socket.io)",
  "Buyurtma holatlari mashinasi: Yangi → Oshxonada → Tayyorlanmoqda → Tayyor → Yetkazildi → To'landi",
  "Soxta to'lov simulyatsiyasi: Luhn tekshiruvi, 3D karta, test kartalar, chek va QR kod",
  "Avtomatik ball tizimi: tezlik va baholar asosida xodimlarga ball, darajalar, nishonlar",
  "Direktor tahlili: tushum, soatlar, kategoriyalar, top taomlar, xizmat tezligi",
  "Yangi xodim topish: vakansiya, ariza (PDF rezyume), nomzodlar kanbani, internetdan qidirish havolalari",
  "Taqdimot rejimi: buyurtmalar o'z-o'zidan barcha panellardan oqib o'tadi",
];
const DEMO = [
  { role: 'Direktor', phone: '+998 90 000 00 01', password: 'direktor123' },
  { role: 'Menejer', phone: '+998 90 000 00 02', password: 'menejer123' },
  { role: 'Oshpaz', phone: '+998 90 000 00 03', password: 'oshpaz123' },
  { role: 'Afitsant', phone: '+998 90 000 00 05', password: 'afitsant123' },
  { role: 'Mijoz', phone: '+998 90 000 00 10', password: 'mijoz123' },
];

export default function AboutProjectPage() {
  useDocumentTitle(uz.nav.project);
  const role = useSelector((s) => s.auth.user?.role);
  return (
    <div className="pb-24 pt-28">
      <section className="container-x max-w-4xl text-center">
        <span className="caption">O'quv loyihasi · 2026</span>
        <h1 className="mt-3 font-display text-display-sm md:text-display">{uz.brand.title}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-saroy-cream/85">
          Restoranning butun ish jarayonini — mijoz buyurtmasidan to'lov va xodimlar reytingigacha — bitta tizimda boshqaradigan veb-ilova.
        </p>
        <p className="mt-6 text-saroy-gold">Muallif: <b>{uz.brand.author}</b> · Mars IT School, frontend yo'nalishi o'quvchisi</p>
      </section>

      <section className="container-x py-16">
        <SectionTitle caption="Qanday bog'langan" title="5 ta rol" />
        <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          {ROLES.map((r, i) => (
            <div key={r.key} className="flex flex-1 flex-col items-center gap-3 lg:flex-row">
              <div className="card flex w-full flex-1 flex-col items-center gap-3 p-5 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-saroy-gold/15 text-saroy-gold"><r.icon className="h-7 w-7" /></span>
                <h3 className="font-display text-h4">{uz.roles[r.key]}</h3>
                <p className="text-sm text-saroy-muted">{r.text}</p>
              </div>
              {i < ROLES.length - 1 && (
                <svg viewBox="0 0 40 16" className="h-4 w-10 shrink-0 rotate-90 text-saroy-gold lg:rotate-0" aria-hidden><path d="M0 8h34m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="container-x grid gap-10 py-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-5 font-display text-h2">Asosiy imkoniyatlar</h2>
          <ul className="flex flex-col gap-3">
            {FEATURES.map((f) => <li key={f} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-saroy-gold" aria-hidden />{f}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="mb-5 font-display text-h2">Texnologiyalar</h2>
          <div className="flex flex-wrap gap-2">
            {STACK.map((s) => <span key={s} className="rounded-full border border-saroy-gold/40 bg-saroy-gold/10 px-4 py-1.5 text-sm text-saroy-goldLt">{s}</span>)}
          </div>
          <h2 className="mb-4 mt-10 font-display text-h3">Demo hisoblar</h2>
          <Table columns={[{ key: 'role', header: 'Rol' }, { key: 'phone', header: 'Telefon', className: 'tabular' }, { key: 'password', header: 'Parol', className: 'font-mono' }]} rows={DEMO} rowKey="role" />
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/kirish"><Button iconRight={ArrowRight}>Demo kirish</Button></Link>
            {role === 'DIRECTOR' && <Link to="/direktor/taqdimot"><Button variant="secondary" icon={Presentation}>Taqdimot rejimi</Button></Link>}
          </div>
        </div>
      </section>
    </div>
  );
}
