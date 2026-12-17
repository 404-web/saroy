import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSettings } from '../features/settings/settingsApi';

// Sets "<title> · <restaurant name>"; staff see the unread count prefix.
export function useDocumentTitle(title) {
  const unread = useSelector((s) => s.notifications.unread);
  const role = useSelector((s) => s.auth.user?.role);
  const { restaurantName } = useSettings();
  useEffect(() => {
    const prefix = role && role !== 'CUSTOMER' && unread > 0 ? `(${unread}) ` : '';
    document.title = `${prefix}${title ? `${title} · ` : ''}${restaurantName}`;
  }, [title, unread, role, restaurantName]);
}
