import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar.jsx';
import BottomTabs from './BottomTabs.jsx';
import LiveClock from './LiveClock.jsx';
import ErrorBoundary from './ErrorBoundary.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { NAV_ITEMS, NAV_BY_KEY } from '../navigation.js';

const env = import.meta.env;
const titleOverrides = {
  dashboard: env.VITE_NAV_DASHBOARD_TITLE,
  schedule:  env.VITE_NAV_SCHEDULE_TITLE,
  tasks:     env.VITE_NAV_TASKS_TITLE,
  expenses:  env.VITE_NAV_EXPENSES_TITLE
};

const titles = Object.fromEntries(
  NAV_ITEMS.map((i) => [i.path, titleOverrides[i.key] || i.label])
);

export default function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const title = titles[pathname] || NAV_BY_KEY.dashboard.label;

  return (
    <div className="min-h-screen flex bg-bg text-white">
      <Sidebar />
      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <header className="sticky top-0 z-20 bg-bg/85 backdrop-blur border-b border-border">
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 md:py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.18em] text-muted">{user?.displayName || 'Welcome'}</div>
              <h1 className="text-lg md:text-2xl font-bold truncate">{title}</h1>
            </div>
            <LiveClock />
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 md:px-8 py-5 md:py-8 animate-fadeIn">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
      <BottomTabs />
    </div>
  );
}
