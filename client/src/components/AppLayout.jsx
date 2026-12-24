import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home, LayoutDashboard, Briefcase, SquareKanban, Building2, CalendarDays, ShieldCheck, UserRound, LogOut, Menu, X,
} from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import axios from 'axios';
import { daysUntil, initials } from '../utils';
import AnnouncementBanner from './AnnouncementBanner';

// sidebar layout for logged in users
const AppLayout = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [open, setOpen] = useState(false);
  const [soon, setSoon] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // number of interviews in the next 7 days, shown as a badge
  useEffect(() => {
    fetchUpcoming();
    setOpen(false);
  }, [location.pathname]);

  const fetchUpcoming = async () => {
    try {
      const response = await axios.get('/interviews/upcoming');
      setSoon(response.data.data.filter((i) => daysUntil(i.date) <= 7).length);
    } catch (err) {
      // the login token expired or is wrong: log out and go to the login page
      if (err.response && err.response.status === 401) {
        handleLogout();
      }
    }
  };

  const links = [
    { to: '/', label: 'Home page', icon: Home },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/crud', label: 'Applications', icon: Briefcase },
    { to: '/board', label: 'Kanban Board', icon: SquareKanban },
    { to: '/companies', label: 'Companies', icon: Building2 },
    { to: '/interviews', label: 'Interviews', icon: CalendarDays, badge: soon },
  ];
  if (user.role === 'admin') links.push({ to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck });

  // LOGOUT: forget the token and the user saved in the browser
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    navigate('/login');
  }

  const linkStyle = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-brand-50 text-brand-800 dark:bg-night-700 dark:text-brand-200'
        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-night-800 dark:hover:text-stone-100'
    }`;

  const sidebar = (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center justify-between px-5 border-b border-stone-200 dark:border-night-700">
        <Logo to="/dashboard" />
        <button onClick={() => setOpen(false)} className="icon-btn lg:hidden" aria-label="Close menu"><X className="w-5 h-5" /></button>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon, badge }) => (
          <NavLink key={to} to={to} end={to === '/'} className={linkStyle}>
            <Icon className="w-5 h-5" />
            <span className="flex-1">{label}</span>
            {badge > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-white text-xs flex items-center justify-center">{badge}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-stone-200 dark:border-night-700">
        <NavLink to="/profile" className={linkStyle}>
          <span className="w-8 h-8 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center">
            {initials(user.name)}
          </span>
          <span className="flex-1 min-w-0">
            <span className="block truncate">{user.name}</span>
            <span className="block text-xs muted truncate">{user.email}</span>
          </span>
          <UserRound className="w-4 h-4" />
        </NavLink>
        <div className="flex items-center justify-between mt-2 px-1">
          <ThemeToggle />
          <button onClick={handleLogout} className="btn-secondary py-1.5">
            <LogOut className="w-4 h-4" /> Log out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      {/* desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-white dark:bg-night-900 border-r border-stone-200 dark:border-night-700">
        {sidebar}
      </aside>

      {/* mobile sidebar */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white dark:bg-night-900 shadow-xl">{sidebar}</aside>
        </div>
      )}

      {/* mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 h-16 flex items-center justify-between px-4 bg-white/90 dark:bg-night-900/90 backdrop-blur border-b border-stone-200 dark:border-night-700">
        <button onClick={() => setOpen(true)} className="icon-btn" aria-label="Open menu"><Menu className="w-5 h-5" /></button>
        <Logo to="/dashboard" />
        <ThemeToggle />
      </header>

      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        <AnnouncementBanner />
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
