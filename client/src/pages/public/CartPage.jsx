import CartContent from '../../components/menu/CartContent';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { uz } from '../../locales/uz';

export default function CartPage() {
  useDocumentTitle(uz.cart.title);
  return (
    <section className="container-x max-w-2xl pb-16 pt-28">
      <h1 className="mb-6 font-display text-h1">{uz.cart.title}</h1>
      <CartContent />
    </section>
  );
}
