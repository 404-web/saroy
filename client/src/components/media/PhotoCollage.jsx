import SmartImage from './SmartImage';

export default function PhotoCollage({ photos }) {
  const [a, b, c] = photos;
  return (
    <div className="grid h-[420px] grid-cols-5 grid-rows-6 gap-3 sm:h-[520px]">
      <SmartImage src={a.src} alt={a.alt} className="col-span-3 row-span-6 rounded-card" />
      <SmartImage src={b.src} alt={b.alt} className="col-span-2 row-span-3 rounded-card" />
      <SmartImage src={c.src} alt={c.alt} className="col-span-2 row-span-3 rounded-card" />
    </div>
  );
}
