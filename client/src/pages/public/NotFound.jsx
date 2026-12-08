import { Link } from 'react-router-dom';
import SmartImage from '../../components/media/SmartImage';
import Button from '../../components/ui/Button';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

export default function NotFound() {
  useDocumentTitle('Topilmadi');
  return (
    <section className="container-x flex min-h-[80vh] flex-col items-center justify-center gap-6 pb-16 pt-28 text-center">
      <SmartImage src={M.ui('empty-plate')} alt="Bo'sh likopcha" className="h-56 w-56 rounded-full" />
      <span className="font-display text-6xl text-saroy-gold">404</span>
      <h1 className="font-display text-h2">{uz.errors.notFoundTitle}</h1>
      <p className="max-w-md text-saroy-muted">{uz.errors.notFoundText}</p>
      <Link to="/"><Button size="lg">{uz.receipt.home}</Button></Link>
    </section>
  );
}
