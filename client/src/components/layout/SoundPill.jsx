import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { unlockAudio, isAudioUnlocked, onAudioChange } from '../../hooks/useSound';
import { uz } from '../../locales/uz';

// Browsers block audio until a user gesture: show a pill until the first click anywhere.
export default function SoundPill() {
  const [unlocked, setUnlocked] = useState(isAudioUnlocked());
  useEffect(() => {
    const off = onAudioChange(() => setUnlocked(isAudioUnlocked()));
    const first = () => unlockAudio();
    window.addEventListener('pointerdown', first, { once: true });
    window.addEventListener('keydown', first, { once: true });
    return () => { off(); window.removeEventListener('pointerdown', first); window.removeEventListener('keydown', first); };
  }, []);
  if (unlocked) return null;
  return (
    <button type="button" onClick={unlockAudio} className="fixed bottom-24 right-4 z-[65] inline-flex items-center gap-2 rounded-full bg-saroy-gold px-4 py-2 text-sm font-semibold text-saroy-black shadow-gold-glow animate-pulse-gold md:bottom-6">
      <Volume2 className="h-4 w-4" aria-hidden /> {uz.common.soundOn}
    </button>
  );
}
