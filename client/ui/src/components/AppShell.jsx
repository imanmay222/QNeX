import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import {
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  LayoutGrid,
  LogOut,
  Menu,
  PlusSquare,
  User,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
  { label: 'Create Test', path: '/createTest', icon: PlusSquare },
  { label: 'Attend Test', path: '/attendTest', icon: CheckSquare },
  { label: 'Review Test', path: '/reviewTest', icon: ClipboardCheck },
];

export function AppShell({
  title,
  subtitle = 'Workspace overview',
  headerRight = null,
  children,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(location.pathname);
  const menuRef = useRef(null);

  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  const fullName = Cookies.get('name') || 'Learner';
  const username = Cookies.get('username') || 'qnex_user';

  useEffect(() => {
    const handleOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogout = () => {
    Cookies.remove('login');
    Cookies.remove('name');
    Cookies.remove('username');
    navigate('/');
  };

  const isRouteActive = (path) => {
    if (path === '/reviewTest' && location.pathname.startsWith('/reviewtest')) {
      return true;
    }
    return location.pathname === path;
  };

  const renderNavLinks = (isCollapsedView = false) => (
    <>
      <nav className="flex-1 space-y-1.5 px-3 py-4" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              title={isCollapsedView ? item.label : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
                isCollapsedView ? 'justify-center px-2.5' : ''
              } ${
                active
                  ? 'bg-white/20 font-semibold text-white shadow-sm backdrop-blur-sm'
                  : 'font-medium text-white/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-white"
                />
              )}
              <Icon className="h-5 w-5 shrink-0" strokeWidth={2} />
              {!isCollapsedView && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1.5 border-t border-white/15 px-3 py-4">
        <Link
          to="/settings"
          title={isCollapsedView ? 'Profile' : undefined}
          className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
            isCollapsedView ? 'justify-center px-2.5' : ''
          } ${
            location.pathname === '/settings'
              ? 'bg-white/20 font-semibold text-white shadow-sm backdrop-blur-sm'
              : 'font-medium text-white/85 hover:bg-white/10 hover:text-white'
          }`}
        >
          {location.pathname === '/settings' && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-white"
            />
          )}
          <User className="h-5 w-5 shrink-0" strokeWidth={2} />
          {!isCollapsedView && <span className="truncate">Profile</span>}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={isCollapsedView ? 'Logout' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 transition-all duration-200 hover:bg-white/10 hover:text-white ${
            isCollapsedView ? 'justify-center px-2.5' : ''
          }`}
        >
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={2} />
          {!isCollapsedView && <span className="truncate">Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-[#0F172A]">
      {/* Desktop Left Sidebar */}
      <aside
        className={`relative hidden shrink-0 flex-col bg-gradient-to-b from-[#2B7DE9] to-[#1D63DC] text-white transition-all duration-200 ease-out md:flex ${
          collapsed ? 'w-[76px]' : 'w-[250px]'
        }`}
      >
        {/* Brand Header */}
        <Link
          to="/dashboard"
          className={`flex h-20 items-center justify-center gap-2.5 border-b border-white/15 px-4 ${
            collapsed ? 'px-2' : ''
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-base font-extrabold text-[#2B7DE9] shadow-sm">
            Q
          </span>
          {!collapsed && (
            <span className="text-2xl font-extrabold tracking-tight text-white">
              QNeX
            </span>
          )}
        </Link>

        {renderNavLinks(collapsed)}

        {/* Floating Collapse Toggle Button */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3.5 top-1/2 z-30 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E293B] text-white shadow-md ring-2 ring-white transition-transform duration-150 hover:scale-105"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/35 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[260px] flex-col bg-gradient-to-b from-[#2B7DE9] to-[#1D63DC] text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/15 px-4">
              <Link to="/dashboard" className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-extrabold text-[#2B7DE9]">
                  Q
                </span>
                <span className="text-xl font-extrabold tracking-tight text-white">
                  QNeX
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-[#E2E8F0]/80 bg-[#F4F7FB]/90 backdrop-blur-md">
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] shadow-sm transition hover:bg-[#F8FAFC] md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-2xl font-bold tracking-tight text-[#2B7DE9]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs font-medium text-[#64748B]">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {headerRight}

              {/* User Profile Pill + Quick Menu */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-xl border border-transparent px-3 py-1.5 text-left transition-all duration-200 hover:border-[#E2E8F0] hover:bg-white/80"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs">
                    <User className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div className="hidden min-w-0 sm:block">
                    <p className="max-w-[150px] truncate text-sm font-bold leading-tight text-[#0F172A]">
                      {fullName}
                    </p>
                    <p className="max-w-[150px] truncate text-xs font-medium text-[#64748B]">
                      @{username}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 text-[#64748B] transition-transform duration-150 ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#E2E8F0] bg-white p-1.5 shadow-[0_10px_25px_-5px_rgba(15,23,42,0.12)]"
                  >
                    <Link
                      to="/settings"
                      role="menuitem"
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334155] transition hover:bg-[#EFF6FF] hover:text-[#2563EB]"
                    >
                      <User className="h-4 w-4" />
                      <span>View Profile</span>
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#E11D48] transition hover:bg-[#FFF1F2]"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
