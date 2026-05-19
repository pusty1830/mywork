import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../navigation.js';

export default function BottomTabs() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-card/95 backdrop-blur border-t border-border safe-bottom">
      <div className="grid grid-cols-4">
        {NAV_ITEMS.map(({ key, path, shortLabel, icon: Icon, end }) => (
          <NavLink
            key={key}
            to={path}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] press ${
                isActive ? 'text-accent' : 'text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className="text-xl" />
                <span>{shortLabel}</span>
                {isActive && <span className="w-1 h-1 rounded-full bg-accent" />}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
