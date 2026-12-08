import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);
export const TZ = 'Asia/Tashkent';
export const tz = (d) => dayjs(d).tz(TZ);
export { dayjs };

// Returns current + previous window for a period name.
export function periodRange(period = 'month', now = new Date()) {
  const n = tz(now);
  let from;
  switch (period) {
    case 'today': from = n.startOf('day'); break;
    case 'week': case '7d': from = n.subtract(6, 'day').startOf('day'); break;
    case '30d': from = n.subtract(29, 'day').startOf('day'); break;
    case 'year': from = n.subtract(364, 'day').startOf('day'); break;
    case 'all': from = dayjs('2000-01-01'); break;
    case 'month': default: from = n.startOf('month');
  }
  const to = n;
  const span = to.valueOf() - from.valueOf();
  return {
    from: from.toDate(),
    to: to.toDate(),
    prevFrom: new Date(from.valueOf() - span),
    prevTo: from.toDate(),
  };
}

export const minutesBetween = (a, b) => (a && b ? (new Date(b) - new Date(a)) / 60000 : null);
