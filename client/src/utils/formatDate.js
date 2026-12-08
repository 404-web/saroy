import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/uz-latn';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.locale('uz-latn');

export const TZ = 'Asia/Tashkent';
export const tz = (d) => dayjs(d).tz(TZ);
export const formatDateTime = (d) => (d ? tz(d).format('DD.MM.YYYY, HH:mm') : '—');
export const formatDate = (d) => (d ? tz(d).format('DD.MM.YYYY') : '—');
export const formatTime = (d) => (d ? tz(d).format('HH:mm') : '—');
export const formatClock = (d) => tz(d).format('HH:mm:ss');
export const formatLongDate = (d) => tz(d).format('D MMMM YYYY, dddd');

// "3 daq oldin" style, short and Uzbek.
export function timeAgo(d, now = Date.now()) {
  const diff = Math.max(0, now - new Date(d).getTime());
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'hozir';
  if (m < 60) return `${m} daq oldin`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} soat oldin`;
  return formatDateTime(d);
}

export const mmss = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
export const minutesLabel = (m) => (m == null ? '—' : `${Math.round(m * 10) / 10} daq`);
export { dayjs };
