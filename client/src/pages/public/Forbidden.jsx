import { Link } from 'react-router-dom';
import SmartImage from '../../components/media/SmartImage';
import Button from '../../components/ui/Button';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { M } from '../../utils/media';
import { uz } from '../../locales/uz';

export default function Forbidden() {
  useDocumentTitle('Ruxsat yo\'q');
  return (
    <section className="container-x flex min-h-[80vh] flex-col items-center justify-center gap-6 pb-16 pt-28 text-center">
      <SmartImage src={M.ui('closed-door')} alt="Yopiq restoran eshigi" className="h-64 w-full max-w-md rounded-card" />
      <span className="font-display text-6xl text-saroy-gold">403</span>
      <h1 className="font-display text-h2">{uz.errors.forbiddenTitle}</h1>
      <p className="max-w-md text-saroy-muted">{uz.errors.forbiddenText}</p>
      <Link to="/"><Button size="lg">{uz.common.goHome}</Button></Link>
    </section>
  );
}
