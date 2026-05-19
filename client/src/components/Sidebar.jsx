import { NavLink } from 'react-router-dom';
import { FiLogOut } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { APP_NAME, APP_TAGLINE, APP_INITIAL } from '../branding.js';
import { NAV_ITEMS } from '../navigation.js';

export default function Sidebar() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
      toast.success('Logged out');
    } catch {
      toast.error('Failed to log out');
    }
  }

  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-border bg-card/60 backdrop-blur sticky top-0 h-screen">
      <div className="px-5 pt-6 pb-4 flex items-center gap-2">
        <div className="w-9 h-9 rounded-xl bg-accent/20 flex items-center justify-center text-accent font-bold text-lg">{APP_INITIAL}</div>
        <div>
          <div className="text-sm font-semibold leading-none">{APP_NAME}</div>
          <div className="text-[11px] text-muted font-mono mt-1">{APP_TAGLINE}</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ key, path, label, icon: Icon, end }) => (
          <NavLink
            key={key}
            to={path}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm press ${
                isActive
                  ? 'bg-accent/15 text-accent border border-accent/30'
                  : 'text-textDim hover:bg-cardHover border border-transparent'
              }`
            }
          >
            <Icon className="text-lg" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-5 pt-2 border-t border-border">
        <div className="flex items-center gap-3 px-2 py-2">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="" className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-accent/30 flex items-center justify-center text-sm font-semibold">
              {(user?.displayName || user?.email || '?').charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user?.displayName || 'You'}</div>
            <div className="text-[11px] text-muted truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-muted hover:text-accent hover:bg-cardHover press"
        >
          <FiLogOut /> Logout
        </button>
      </div>
    </aside>
  );
}
