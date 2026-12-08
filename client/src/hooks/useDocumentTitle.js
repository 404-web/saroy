import { useEffect } from 'react';
import { useSelector } from 'react-redux';

// Sets "<title> · Saroy"; staff see the unread count prefix.
export function useDocumentTitle(title) {
  const unread = useSelector((s) => s.notifications.unread);
  const role = useSelector((s) => s.auth.user?.role);
  useEffect(() => {
    const prefix = role && role !== 'CUSTOMER' && unread > 0 ? `(${unread}) ` : '';
    document.title = `${prefix}${title ? `${title} · ` : ''}Saroy`;
  }, [title, unread, role]);
}
