import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon';
import { Logo } from './ui';

const NAV = [
  { to: '/', label: 'Dashboard', short: 'Home', icon: 'dashboard', end: true },
  { to: '/expenses', label: 'Expenses', short: 'Expenses', icon: 'list', end: true },
  { to: '/categories', label: 'Categories', short: 'Categories', icon: 'tag' },
  { to: '/reports', label: 'Reports', short: 'Reports', icon: 'chart' },
];

const TITLES = {
  '/': 'Dashboard',
  '/expenses': 'Expenses',
  '/expenses/new': 'Add expense',
  '/categories': 'Categories',
  '/reports': 'Monthly report',
};

export default function Layout() {
  const { pathname } = useLocation();

  // WCAG 2.4.2: a meaningful page title per route
  useEffect(() => {
    const title =
      TITLES[pathname] ?? (pathname.endsWith('/edit') ? 'Edit expense' : 'Page not found');
    document.title = `${title} · PaisaTrack`;
  }, [pathname]);

  return (
    <div className="relative min-h-screen md:flex">
      <a href="#main" className="skip-link">
        Skip to main content
      </a>

      <nav
        aria-label="Main"
        className="on-dark hidden w-60 shrink-0 flex-col gap-7 bg-ink px-5 py-7 text-[#E7E5E0] md:flex"
      >
        <Logo />
        <ul className="flex flex-col gap-1">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[10px] px-3.5 py-3 text-[15px] no-underline ${
                    isActive
                      ? 'bg-ink-2 font-semibold text-white hover:text-white'
                      : 'text-[#C9C6BF] hover:bg-ink-2 hover:text-white'
                  }`
                }
              >
                <Icon name={item.icon} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-1 flex-col gap-6 px-4 pb-28 pt-6 outline-none sm:px-6 md:px-10 md:pb-10 md:pt-8"
      >
        <Outlet />
      </main>

      <nav
        aria-label="Main mobile"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[76px] items-center justify-around border-t border-line bg-white px-2 pb-2 md:hidden"
      >
        {NAV.slice(0, 2).map((item) => (
          <TabLink key={item.to} item={item} />
        ))}
        <Link
          to="/expenses/new"
          aria-label="Add expense"
          className="-mt-6 flex h-14 w-14 items-center justify-center rounded-[18px] bg-brand text-white shadow-[0_6px_16px_rgba(15,107,83,0.35)] hover:text-white"
        >
          <Icon name="plus" size={26} strokeWidth={2.5} />
        </Link>
        {NAV.slice(2).map((item) => (
          <TabLink key={item.to} item={item} />
        ))}
      </nav>
    </div>
  );
}

function TabLink({ item }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex w-[68px] flex-col items-center gap-1 pt-2 text-[11px] no-underline ${
          isActive ? 'font-bold text-brand' : 'font-medium text-muted'
        }`
      }
    >
      <Icon name={item.icon} size={22} />
      {item.short}
    </NavLink>
  );
}
