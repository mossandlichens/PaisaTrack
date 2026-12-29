import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon';
import SettingsSheet from './SettingsSheet';
import ThemeSwitch from './ThemeSwitch';
import CurrencySelect from './CurrencySelect';
import CurrencyNotice from './CurrencyNotice';
import AppVersion from './AppVersion';
import { ConversionNote, Logo } from './ui';
import { useData } from '../context/data-context';

const NAV = [
  { to: '/', label: 'Dashboard', short: 'Home', icon: 'dashboard', end: true },
  { to: '/expenses', label: 'Expenses', short: 'Expenses', icon: 'list', end: true },
  { to: '/categories', label: 'Categories', short: 'Categories', icon: 'tag' },
  { to: '/reports', label: 'Reports', short: 'Reports', icon: 'chart' },
  { to: '/import', label: 'Import', short: 'Import', icon: 'upload' },
  { to: '/accounts', label: 'Accounts and rules', short: 'Accounts', icon: 'tag' },
  { to: '/imports', label: 'Import history', short: 'History', icon: 'list' },
];

// The phone's tab bar has room for four; the other screens are linked from Expenses and the wizard.
const MOBILE_NAV = NAV.slice(0, 4);

const TITLES = {
  '/': 'Dashboard',
  '/expenses': 'Expenses',
  '/expenses/new': 'Add expense',
  '/categories': 'Categories',
  '/reports': 'Monthly report',
  '/import': 'Import statement',
  '/accounts': 'Accounts and rules',
  '/imports': 'Import history',
};

export default function Layout() {
  const { pendingCount } = useData();
  const { pathname } = useLocation();
  const [settingsOpen, setSettingsOpen] = useState(false);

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
        className="on-dark hidden w-60 shrink-0 flex-col gap-7 bg-sidebar px-5 py-7 text-sidebar-text md:flex"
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
                      ? 'bg-sidebar-2 font-semibold text-white hover:text-white'
                      : 'text-sidebar-text hover:bg-sidebar-2 hover:text-white'
                  }`
                }
              >
                <Icon name={item.icon} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-3">
          <CurrencySelect onSidebar />
          <ThemeSwitch onSidebar />
          <AppVersion className="px-1 text-sidebar-text" />
        </div>
      </nav>

      <header className="flex items-center justify-between px-4 pt-4 sm:px-6 md:hidden">
        <Logo dark={false} />
        <button
          type="button"
          className="icon-btn !text-ink"
          aria-label="Settings"
          aria-haspopup="dialog"
          onClick={() => setSettingsOpen(true)}
        >
          <Icon name="settings" size={22} />
        </button>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-1 flex-col gap-6 px-4 pb-28 pt-4 outline-none sm:px-6 md:px-10 md:pb-10 md:pt-8"
      >
        <CurrencyNotice />
        <ConversionNote count={pendingCount} />
        <Outlet />
      </main>

      <nav
        aria-label="Main mobile"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[76px] items-center justify-around border-t border-line bg-surface px-2 pb-2 md:hidden"
      >
        {MOBILE_NAV.slice(0, 2).map((item) => (
          <TabLink key={item.to} item={item} />
        ))}
        <Link
          to="/expenses/new"
          aria-label="Add expense"
          className="-mt-6 flex h-14 w-14 items-center justify-center rounded-[18px] bg-brand text-on-brand shadow-[0_6px_16px_rgba(15,107,83,0.35)] hover:text-on-brand"
        >
          <Icon name="plus" size={26} strokeWidth={2.5} />
        </Link>
        {MOBILE_NAV.slice(2).map((item) => (
          <TabLink key={item.to} item={item} />
        ))}
      </nav>

      <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} />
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
          isActive ? 'font-bold text-brand-text' : 'font-medium text-muted'
        }`
      }
    >
      <Icon name={item.icon} size={22} />
      {item.short}
    </NavLink>
  );
}
