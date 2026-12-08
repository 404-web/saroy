import { Link } from 'react-router-dom';
import VideoBackground from '../../../components/media/VideoBackground';
import Logo from '../../../components/layout/Logo';
import { M } from '../../../utils/media';
import { uz } from '../../../locales/uz';

// Split screen: video left (55%), form right. On mobile the video is a 30vh banner.
export default function AuthShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <VideoBackground src={M.video('login')} poster={M.poster('login')} className="h-[30vh] min-h-[200px] lg:h-auto lg:min-h-screen lg:w-[55%]">
        <div className="flex h-full flex-col justify-between p-6 lg:p-12">
          <Logo size="md" />
          <blockquote className="hidden max-w-lg lg:block">
            <p className="font-display text-4xl italic leading-tight">«{uz.auth.quote}»</p>
            <footer className="mt-4 text-saroy-goldLt">— {uz.auth.quoteBy}</footer>
          </blockquote>
        </div>
      </VideoBackground>
      <main id="main" className="flex flex-1 items-start justify-center px-4 py-10 lg:items-center lg:px-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <Link to="/" className="sr-only focus:not-sr-only">{uz.common.goHome}</Link>
    </div>
  );
}
