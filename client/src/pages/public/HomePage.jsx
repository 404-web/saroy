import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Clock, MapPin, Navigation, Phone, QrCode } from 'lucide-react';
import VideoBackground from '../../components/media/VideoBackground';
import SmartImage from '../../components/media/SmartImage';
import PhotoCollage from '../../components/media/PhotoCollage';
import Button from '../../components/ui/Button';
import SectionTitle from '../../components/ui/SectionTitle';
import { SkeletonGrid } from '../../components/ui/Skeleton';
import { Star8 } from '../../components/layout/Logo';
import DishCard from '../../components/menu/DishCard';
import { useSettings } from '../../features/settings/settingsApi';
import DishModal from '../../components/menu/DishModal';
import HomeStats from './home/HomeStats';
import HowItWorks from './home/HowItWorks';
import Reviews from './home/Reviews';
import { useCategoriesQuery, useMenuQuery } from '../../features/menu/menuApi';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

export default function HomePage() {
  const s = useSettings();
  useDocumentTitle(uz.nav.home);
  const { data: menu = [], isLoading } = useMenuQuery({});
  const { data: categories = [] } = useCategoriesQuery();
  const [open, setOpen] = useState(null);
  const popular = menu.filter((d) => d.isPopular).slice(0, 8);

  return (
    <>
      {/* 1. Hero */}
      <VideoBackground src={M.video('hero')} poster={M.poster('hero')} className="h-[100svh] min-h-[600px]">
        <div className="container-x flex h-full flex-col items-center justify-center text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="flex flex-col items-center gap-5">
            <span className="caption tracking-[0.3em]">{uz.home.caption}</span>
            <Star8 className="h-10 w-10 text-saroy-gold" />
            <h1 className="font-display text-display-sm tracking-[0.12em] md:text-display">{s.restaurantName}</h1>
            <p className="max-w-xl font-display text-xl italic text-saroy-goldLt md:text-2xl">{s.slogan}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Link to="/menyu"><Button size="lg" iconRight={ArrowRight}>{uz.home.toMenu}</Button></Link>
              <a href="#qanday-ishlaydi"><Button size="lg" variant="secondary" icon={QrCode}>{uz.home.qr}</Button></a>
            </div>
          </motion.div>
          <a href="#mashhur" className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-xs text-saroy-muted" aria-label={uz.home.scroll}>
            <span className="flex h-10 w-6 justify-center rounded-full border border-saroy-cream/40 pt-2"><span className="h-2 w-1 animate-scroll-dot rounded-full bg-saroy-gold" /></span>
            <ChevronDown className="h-4 w-4" aria-hidden />
          </a>
          <span className="absolute bottom-8 left-4 hidden items-center gap-2 text-sm text-saroy-cream/80 md:flex lg:left-16"><Clock className="h-4 w-4 text-saroy-gold" />{uz.brand.hours}</span>
        </div>
      </VideoBackground>

      {/* 2. Stats */}
      <HomeStats dishes={menu.length} />

      {/* 3. Popular */}
      <section id="mashhur" className="container-x py-20">
        <SectionTitle align="left" caption="Tavsiya" title={uz.home.popular} subtitle={uz.home.popularSub}
          action={<Link to="/menyu" className="inline-flex items-center gap-1 text-saroy-gold hover:underline">{uz.home.seeAll} <ArrowRight className="h-4 w-4" /></Link>} />
        {isLoading ? <SkeletonGrid count={4} /> : (
          <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
            {popular.map((d, i) => <div key={d.id} className="w-[78vw] shrink-0 snap-start sm:w-[45vw] md:w-auto"><DishCard dish={d} index={i} onOpen={setOpen} /></div>)}
          </div>
        )}
      </section>

      {/* 4. About */}
      <section id="biz-haqimizda" className="border-y border-saroy-line bg-saroy-coal/40 py-20">
        <div className="container-x flex flex-col gap-12 lg:flex-row lg:items-center">
          <div className="lg:w-1/2">
            <PhotoCollage photos={[
              { src: M.ui('interior-1'), alt: 'Saroy restorani zali' },
              { src: M.ui('kazan-plov'), alt: 'Qozonda damlanayotgan osh' },
              { src: M.ui('team-kitchen'), alt: 'Oshxona jamoasi' },
            ]} />
          </div>
          <div className="flex flex-col gap-5 lg:w-1/2">
            <span className="caption">2014 yildan beri</span>
            <h2 className="font-display text-h2 md:text-h1">{uz.home.aboutTitle}</h2>
            {uz.home.aboutP.map((p) => <p key={p} className="text-saroy-cream/85">{p}</p>)}
            <div className="mt-2 flex items-center gap-4">
              <SmartImage src={M.ui('chef-portrait')} alt="Bosh oshpaz Rustam Karimov" className="h-16 w-16 rounded-full border-2 border-saroy-gold" />
              <span className="font-display text-xl italic text-saroy-goldLt">{uz.home.signature}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <HowItWorks />

      {/* 6. Kitchen video strip */}
      <VideoBackground src={M.video('kitchen')} poster={M.poster('kitchen')} overlay="dark" className="h-[50vh] min-h-[320px]">
        <div className="container-x flex h-full flex-col items-center justify-center gap-4 text-center">
          <span className="caption">Oshxonamiz</span>
          <blockquote className="max-w-3xl font-display text-3xl italic leading-tight md:text-5xl">«{uz.home.kitchenQuote}»</blockquote>
        </div>
      </VideoBackground>

      {/* 7. Categories */}
      <section className="container-x py-20">
        <SectionTitle caption="Menyu" title={uz.home.categories} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.slug} to={`/menyu?kategoriya=${c.slug}`} className={`group relative overflow-hidden rounded-card ${i === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-[4/3]'}`}>
              <SmartImage src={c.imageUrl} alt={c.name} className="absolute inset-0 h-full w-full" hoverZoom />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-display text-xl md:text-2xl">{c.name}</h3>
                <span className="text-xs text-saroy-goldLt">{c.itemCount} ta taom</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Reviews */}
      <Reviews />

      {/* 9. Careers banner */}
      <section className="relative overflow-hidden">
        <SmartImage src={M.ui('team-kitchen')} alt="" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-saroy-black via-saroy-black/80 to-saroy-black/30" />
        <div className="container-x relative flex flex-col items-start gap-5 py-24">
          <span className="caption">Ish o'rinlari</span>
          <h2 className="max-w-xl font-display text-h2 md:text-h1">{uz.home.joinTitle}</h2>
          <p className="max-w-lg text-saroy-cream/85">{uz.home.joinText}</p>
          <Link to="/ish-orinlari"><Button size="lg" iconRight={ArrowRight}>{uz.home.joinBtn}</Button></Link>
        </div>
      </section>

      {/* 10. Location */}
      <section className="container-x py-20">
        <SectionTitle caption="Bizni toping" title={uz.home.locationTitle} />
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="card flex flex-col gap-5 p-7 lg:w-[400px]">
            <p className="flex items-start gap-3"><MapPin className="mt-1 h-5 w-5 shrink-0 text-saroy-gold" />{s.address}</p>
            <a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-3 hover:text-saroy-gold"><Phone className="h-5 w-5 text-saroy-gold" />{s.phone}</a>
            <p className="flex items-center gap-3"><Clock className="h-5 w-5 text-saroy-gold" />{uz.brand.hours}</p>
            <a href="https://www.google.com/maps/search/?api=1&query=Amir+Temur+ko'chasi+108+Toshkent" target="_blank" rel="noopener noreferrer" className="mt-auto">
              <Button full icon={Navigation}>{uz.home.directions}</Button>
            </a>
          </div>
          <SmartImage src={M.ui('street-night')} alt="Kechki Toshkent ko'chasi" className="min-h-[320px] flex-1 rounded-card" />
        </div>
      </section>
      <DishModal dish={open} onClose={() => setOpen(null)} onOpen={setOpen} />
    </>
  );
}
