import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useMediaQuery } from '../../hooks/useMediaQuery';

// Muted looping background video. Poster only on small screens, reduced motion and save-data.
export default function VideoBackground({ src, poster, overlay = 'gradient', opacity = 1, className, children }) {
  const ref = useRef(null);
  const wrap = useRef(null);
  const small = useMediaQuery('(max-width: 767px)');
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const saveData = typeof navigator !== 'undefined' && navigator.connection?.saveData;
  const posterOnly = small || reduce || saveData;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v || posterOnly) return undefined;
    let visible = true;
    const sync = () => {
      if (document.hidden || !visible) v.pause();
      else v.play().catch(() => {}); // autoplay can be refused; poster stays visible
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0.05 });
    io.observe(wrap.current);
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [posterOnly]);

  return (
    <div ref={wrap} className={clsx('relative overflow-hidden', className)}>
      <div className="absolute inset-0" style={{ opacity }}>
        {posterOnly || failed ? (
          <img src={poster} alt="" className="h-full w-full object-cover" aria-hidden />
        ) : (
          <video
            ref={ref}
            className="h-full w-full object-cover"
            src={src}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setFailed(true)}
            aria-hidden
          />
        )}
      </div>
      {overlay === 'gradient' && <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80" aria-hidden />}
      {overlay === 'dark' && <div className="absolute inset-0 bg-black/60" aria-hidden />}
      <div className="relative h-full">{children}</div>
    </div>
  );
}
