import MyPointsPanel from '../shared/MyPointsPanel';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function WaiterPoints() {
  useDocumentTitle('Ballarim');
  return <MyPointsPanel role="WAITER" />;
}
