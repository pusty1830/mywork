import { FiHome, FiClock, FiCheckSquare, FiDollarSign } from 'react-icons/fi';

const env = import.meta.env;

export const NAV_ITEMS = [
  {
    key: 'dashboard',
    path: env.VITE_NAV_DASHBOARD_PATH || '/',
    label: env.VITE_NAV_DASHBOARD_LABEL || 'Dashboard',
    shortLabel: env.VITE_NAV_DASHBOARD_SHORT_LABEL || env.VITE_NAV_DASHBOARD_LABEL || 'Home',
    icon: FiHome,
    end: true
  },
  {
    key: 'schedule',
    path: env.VITE_NAV_SCHEDULE_PATH || '/schedule',
    label: env.VITE_NAV_SCHEDULE_LABEL || 'Schedule',
    shortLabel: env.VITE_NAV_SCHEDULE_SHORT_LABEL || env.VITE_NAV_SCHEDULE_LABEL || 'Day',
    icon: FiClock
  },
  {
    key: 'tasks',
    path: env.VITE_NAV_TASKS_PATH || '/tasks',
    label: env.VITE_NAV_TASKS_LABEL || 'Tasks',
    shortLabel: env.VITE_NAV_TASKS_SHORT_LABEL || env.VITE_NAV_TASKS_LABEL || 'Tasks',
    icon: FiCheckSquare
  },
  {
    key: 'expenses',
    path: env.VITE_NAV_EXPENSES_PATH || '/expenses',
    label: env.VITE_NAV_EXPENSES_LABEL || 'Expenses',
    shortLabel: env.VITE_NAV_EXPENSES_SHORT_LABEL || env.VITE_NAV_EXPENSES_LABEL || 'Money',
    icon: FiDollarSign
  }
];

export const NAV_BY_KEY = Object.fromEntries(NAV_ITEMS.map((i) => [i.key, i]));
