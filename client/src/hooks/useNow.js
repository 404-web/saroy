import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

// Server-corrected "now" that re-renders every `interval` ms.
export function useNow(interval = 1000) {
  const offset = useSelector((s) => s.auth.serverOffset);
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + offset), interval);
    return () => clearInterval(id);
  }, [interval, offset]);
  return now;
}
