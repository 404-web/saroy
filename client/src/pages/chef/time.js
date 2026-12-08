export const minutesBetween = (a, b) => (a && b ? (new Date(b) - new Date(a)) / 60000 : 0);
