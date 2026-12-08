import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Flame, Leaf, MapPin, ShoppingBag } from 'lucide-react';
import clsx from 'clsx';
import VideoBackground from '../../components/media/VideoBackground';
import CategoryTabs from '../../components/menu/CategoryTabs';
import DishCard from '../../components/menu/DishCard';
import DishModal from '../../components/menu/DishModal';
import SearchInput from '../../components/ui/SearchInput';
import SegmentedControl from '../../components/ui/SegmentedControl';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { SkeletonGrid } from '../../components/ui/Skeleton';
import { useCategoriesQuery, useMenuQuery } from '../../features/menu/menuApi';
import { cartCount, cartSubtotal, openDrawer, setTable, syncWithMenu } from '../../features/cart/cartSlice';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { formatSum } from '../../utils/formatSum';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

export default function MenuPage() {
  useDocumentTitle(uz.menu.title);
  const [params, setParams] = useSearchParams();
  const cat = params.get('kategoriya') ?? '';
  const q = params.get('q') ?? '';
  const sort = params.get('saralash') ?? 'popular';
  const [spicy, setSpicy] = useState(false);
  const [veg, setVeg] = useState(false);
  const [open, setOpen] = useState(null);
  const dispatch = useDispatch();
  const table = useSelector((s) => s.cart.table);
  const count = useSelector(cartCount);
  const subtotal = useSelector(cartSubtotal);
  const desktop = useMediaQuery('(min-width: 768px)');
  const { data: categories = [] } = useCategoriesQuery();
  const { data: menu = [], isLoading, isError, refetch } = useMenuQuery({});

  useEffect(() => { if (menu.length) dispatch(syncWithMenu(menu)); }, [menu, dispatch]);

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let items = menu.filter((d) => (!cat || d.category.slug === cat)
      && (!needle || d.name.toLowerCase().includes(needle) || d.description.toLowerCase().includes(needle))
      && (!spicy || d.isSpicy) && (!veg || d.isVegetarian));
    items = [...items].sort((a, b) => {
      if (a.isAvailable !== b.isAvailable) return a.isAvailable ? -1 : 1;
      if (sort === 'cheap') return a.price - b.price;
      if (sort === 'expensive') return b.price - a.price;
      return Number(b.isPopular) - Number(a.isPopular) || a.id - b.id;
    });
    return items;
  }, [menu, cat, q, sort, spicy, veg]);

  const chip = (active, onClick, Icon, label) => (
    <button type="button" aria-pressed={active} onClick={onClick} className={clsx('inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition', active ? 'border-saroy-gold bg-saroy-gold/15 text-saroy-gold' : 'border-saroy-line text-saroy-cream/80 hover:border-saroy-gold/40')}>
      <Icon className="h-4 w-4" aria-hidden />{label}
    </button>
  );

  return (
    <>
      <VideoBackground src={M.video('menu')} poster={M.poster('menu')} className="h-[45vh] min-h-[320px]">
        <div className="container-x flex h-full flex-col justify-end gap-3 pb-10 pt-24">
          <nav aria-label="Breadcrumb" className="text-sm text-saroy-muted"><Link to="/" className="hover:text-saroy-gold">{uz.nav.home}</Link> / <span className="text-saroy-cream">{uz.menu.title}</span></nav>
          <h1 className="font-display text-display-sm md:text-display">{uz.menu.title}</h1>
        </div>
      </VideoBackground>

      <div className="sticky top-[72px] z-30 border-b border-saroy-line bg-saroy-black/90 backdrop-blur-xl">
        <div className="container-x flex flex-col gap-3 py-3">
          <CategoryTabs categories={categories} value={cat} onChange={(v) => setParam('kategoriya', v)} />
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <SearchInput value={q} onChange={(v) => setParam('q', v)} placeholder={uz.menu.searchPlaceholder} className="lg:w-80" />
            <SegmentedControl label="Saralash" size="sm" value={sort} onChange={(v) => setParam('saralash', v === 'popular' ? '' : v)}
              options={[{ value: 'popular', label: uz.menu.sort.popular }, { value: 'cheap', label: uz.menu.sort.cheap }, { value: 'expensive', label: uz.menu.sort.expensive }]} />
            <div className="flex gap-2">
              {chip(spicy, () => setSpicy((v) => !v), Flame, uz.menu.spicy)}
              {chip(veg, () => setVeg((v) => !v), Leaf, uz.menu.vegetarian)}
            </div>
          </div>
        </div>
      </div>

      <section className="container-x py-8">
        {table && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-saroy-gold/50 bg-saroy-gold/10 px-5 py-3">
            <span className="flex items-center gap-2 font-medium text-saroy-goldLt"><MapPin className="h-5 w-5" />{uz.menu.tableBar(table.number, table.zone)}</span>
            <button type="button" className="text-sm text-saroy-gold underline" onClick={() => dispatch(setTable(null))}>{uz.menu.change}</button>
          </div>
        )}
        {isError ? <ErrorState onRetry={refetch} /> : isLoading ? <SkeletonGrid /> : list.length === 0 ? (
          <EmptyState title={uz.menu.notFound} text={uz.menu.notFoundText} action={uz.menu.clearFilters} onAction={() => { setParams({}); setSpicy(false); setVeg(false); }} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((d, i) => <DishCard key={d.id} dish={d} index={i} onOpen={setOpen} />)}
          </div>
        )}
      </section>

      {count > 0 && (desktop ? (
        <button type="button" onClick={() => dispatch(openDrawer())} className="fixed bottom-6 right-6 z-40 inline-flex h-14 items-center gap-3 rounded-full bg-saroy-gold px-6 font-semibold text-saroy-black shadow-gold-glow">
          <ShoppingBag className="h-5 w-5" />{uz.menu.floatingCart(count, formatSum(subtotal))}
        </button>
      ) : (
        <Link to="/savat" className="fixed inset-x-4 bottom-4 z-40 flex h-14 items-center justify-center gap-3 rounded-full bg-saroy-gold font-semibold text-saroy-black shadow-gold-glow">
          <ShoppingBag className="h-5 w-5" />{uz.menu.floatingCart(count, formatSum(subtotal))}
        </Link>
      ))}
      <DishModal dish={open} onClose={() => setOpen(null)} onOpen={setOpen} />
    </>
  );
}
