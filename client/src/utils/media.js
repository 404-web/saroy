// Photo paths used across the UI (files live in public/media).
export const M = {
  ui: (name) => `/media/ui/${name}.webp`,
  video: (name) => `/media/video/${name}.mp4`,
  poster: (name) => `/media/video/${name}.webp`,
  category: (slug) => `/media/categories/${slug}.webp`,
};
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
