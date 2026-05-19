const env = import.meta.env;

export const APP_NAME = env.VITE_APP_NAME || 'Tendr';
export const APP_TAGLINE = env.VITE_APP_TAGLINE || 'Tend to your day.';
export const APP_SUBTITLE = env.VITE_APP_SUBTITLE || 'Your personal command center';
export const APP_INITIAL = (env.VITE_APP_INITIAL || APP_NAME).charAt(0).toUpperCase();
export const APP_DOMAIN = env.VITE_APP_DOMAIN || 'tendr.app';

export const brand = {
  name: APP_NAME,
  tagline: APP_TAGLINE,
  subtitle: APP_SUBTITLE,
  initial: APP_INITIAL,
  domain: APP_DOMAIN
};
