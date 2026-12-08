import { useEffect, useRef, useState } from 'react';
import { useCountUp } from '../../../components/ui/StatCard';
import { usePublicStatsQuery } from './homeApi';
import { uz } from '../../../locales/uz';

function Num({ value, decimals = 0 }) {
  const ref = useRef(null);
  const [go, setGo] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGo(true); io.disconnect(); } }, { threshold: 0.4 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const v = useCountUp(go ? value : 0, 1000);
  return <span ref={ref} className="tabular">{decimals ? v.toFixed(decimals).replace('.', ',') : Math.round(v)}</span>;
}

export default function HomeStats({ dishes }) {
  const { data } = usePublicStatsQuery();
  const items = [
    [uz.home.stats.dishes, dishes || data?.dishes || 0, 0],
    [uz.home.stats.today, data?.todayOrders ?? 0, 0],
    [uz.home.stats.rating, data?.avgRating ?? 0, 1],
    [uz.home.stats.years, 12, 0],
  ];
  return (
    <section className="border-b border-saroy-line bg-saroy-coal/60">
      <div className="container-x grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
        {items.map(([label, value, dec]) => (
          <div key={label} className="flex flex-col items-center gap-1 text-center">
            <span className="font-display text-[44px] leading-none text-saroy-gold"><Num value={value} decimals={dec} /></span>
            <span className="text-sm text-saroy-muted">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
