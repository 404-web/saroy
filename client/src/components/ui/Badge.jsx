import clsx from 'clsx';

const tones = {
  gold: 'bg-saroy-gold/15 text-saroy-goldLt border-saroy-gold/30',
  olive: 'bg-saroy-olive/15 text-[#8BC497] border-saroy-olive/40',
  terra: 'bg-saroy-terra/15 text-[#E58C76] border-saroy-terra/40',
  amber: 'bg-saroy-amber/15 text-[#F0B475] border-saroy-amber/40',
  sky: 'bg-[#5B8DB8]/15 text-[#9CC1E2] border-[#5B8DB8]/40',
  muted: 'bg-white/5 text-saroy-muted border-white/10',
  dark: 'bg-black/60 text-saroy-cream border-white/10 backdrop-blur',
};

export default function Badge({ tone = 'muted', icon: Icon, children, className, size = 'sm' }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 whitespace-nowrap rounded-full border font-medium', size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm', tones[tone], className)}>
      {Icon && <Icon className="h-3.5 w-3.5" aria-hidden />}
      {children}
    </span>
  );
}
