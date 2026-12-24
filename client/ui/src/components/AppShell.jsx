import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import {
  CheckSquare,
  ChevronDown,
  ClipboardCheck,
  LayoutGrid,
  LogOut,
  Menu,
  PlusSquare,
  Settings,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
  { label: 'Create', path: '/createTest', icon: PlusSquare },
  { label: 'Attend', path: '/attendTest', icon: CheckSquare },
  { label: 'Review', path: '/reviewTest', icon: ClipboardCheck },
];

function getInitials(name, username) {
  const source = (name || username || 'Q').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AppShell({
  title,
  subtitle = '',
  headerRight = null,
  maxWidth = 'max-w-6xl',
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });

  const menuRef = useRef(null);
  const navContainerRef = useRef(null);
  const navRefs = useRef({});

  const fullName = Cookies.get('name') || 'Learner';
  const username = Cookies.get('username') || 'qnex_user';
  const initials = getInitials(fullName, username);

  const isRouteActive = (path) => {
    if (path === '/reviewTest' && location.pathname.toLowerCase().startsWith('/reviewtest')) {
      return true;
    }
    return location.pathname === path;
  };

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  // Measure active link pill for smooth sliding indicator
  useLayoutEffect(() => {
    const updateIndicator = () => {
      const activeItem = NAV_ITEMS.find((item) => isRouteActive(item.path));
      const el = activeItem ? navRefs.current[activeItem.path] : null;
      const container = navContainerRef.current;

      if (!el || !container) {
        setIndicator((curr) => ({ ...curr, visible: false }));
        return;
      }

      const elRect = el.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      setIndicator({
        left: elRect.left - containerRect.left,
        width: elRect.width,
        visible: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleLogout = () => {
    Cookies.remove('login');
    Cookies.remove('name');
    Cookies.remove('username');
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Slim Sticky Frosted-White Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0]/90 bg-white/80 backdrop-blur-md">
        <div
          className={`mx-auto flex h-16 w-full ${maxWidth} items-center justify-between gap-4 px-4 sm:px-6`}
        >
          {/* Left: Brand Mark */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F1F5F9] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <Link
              to="/dashboard"
              className="flex items-center gap-2.5 rounded-xl focus-visible:outline-offset-4"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-sm font-extrabold text-white shadow-[0_2px_8px_rgba(79,70,229,0.35)]">
                Q
              </span>
              <span className="text-lg font-extrabold tracking-[-0.03em] text-[#0F172A]">
                QNeX
              </span>
            </Link>
          </div>

          {/* Center: Sliding Active Pill Navigation (Desktop) */}
          <nav
            ref={navContainerRef}
            aria-label="Primary navigation"
            className="relative hidden items-center rounded-full border border-[#E2E8F0] bg-[#F1F5F9]/80 p-1 md:flex"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 h-[calc(100%-8px)] rounded-full bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)] transition-all duration-250 ease-out"
              style={{
                left: indicator.left,
                width: indicator.width,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  ref={(node) => {
                    navRefs.current[item.path] = node;
                  }}
                  to={item.path}
                  className={`relative z-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-[#0F172A]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${active ? 'text-[#4F46E5]' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: User Initials Avatar & Dropdown */}
          <div className="relative flex items-center gap-2" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Open account menu"
              className="flex items-center gap-2.5 rounded-full border border-[#E2E8F0] bg-white py-1 pl-1 pr-2.5 transition-colors hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] font-mono text-[11px] font-bold text-[#4F46E5]">
                {initials}
              </span>
              <span className="hidden max-w-[110px] truncate text-xs font-semibold text-[#0F172A] sm:block">
                {fullName}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="qnex-modal-enter absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-[0_18px_42px_-16px_rgba(15,23,42,0.18)]"
              >
                <div className="border-b border-[#F1F5F9] px-3 py-2.5">
                  <p className="truncate text-xs font-bold text-[#0F172A]">{fullName}</p>
                  <p className="truncate font-mono text-[11px] text-[#64748B]">@{username}</p>
                </div>
                <div className="pt-1">
                  <Link
                    to="/settings"
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#64748B]" />
                    <span>Profile & Settings</span>
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#E11D48] transition-colors hover:bg-[#FFF1F2]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Responsive Mobile Dropdown Nav */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[#E2E8F0] bg-white/95 px-4 py-3 backdrop-blur-md md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#C7D2FE] bg-[#EEF2FF] text-[#4F46E5]'
                        : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="mt-2 flex items-center gap-2 border-t border-[#F1F5F9] pt-2">
              <Link
                to="/settings"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#334155]"
              >
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#E11D48]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign out</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Area with Page Entry Transition */}
      <main
        key={location.pathname}
        className={`qnex-page-enter mx-auto w-full ${maxWidth} flex-1 px-4 py-8 sm:px-6`}
      >
        {(title || headerRight) && (
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="min-w-0">
              {title && (
                <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-[28px]">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>
              )}
            </div>
            {headerRight && <div className="flex shrink-0 items-center gap-2.5">{headerRight}</div>}
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
