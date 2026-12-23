import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import axios from 'axios';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

const linkStyle = ({ isActive }) =>
  `block py-2 md:py-0 text-sm font-medium transition ${isActive ? 'text-brand-700 dark:text-brand-300' : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'}`;

// top navigation + footer for the pages visitors can see
const PublicLayout = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // LOGOUT: forget the token and the user saved in the browser
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    window.location.href = '/'; // reload the home page as a visitor
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-night-950/80 backdrop-blur border-b border-stone-200 dark:border-night-700">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Logo />
          <nav className={`${open ? 'block' : 'hidden'} md:flex md:items-center md:gap-8 absolute md:static top-16 inset-x-0 bg-white dark:bg-night-900 md:bg-transparent md:dark:bg-transparent px-4 md:px-0 py-3 md:py-0 border-b md:border-0 border-stone-200 dark:border-night-700`}>
            <NavLink to="/" end className={linkStyle} onClick={close}>Home</NavLink>
            <NavLink to="/about" className={linkStyle} onClick={close}>About</NavLink>
            <a href="/#features" className="block py-2 md:py-0 text-sm font-medium text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100" onClick={close}>Features</a>
            <a href="/#faq" className="block py-2 md:py-0 text-sm font-medium text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100" onClick={close}>FAQ</a>
            <div className="flex gap-2 pt-3 md:hidden">
              {user ? (
                <>
                  <button onClick={handleLogout} className="btn-secondary flex-1"><LogOut className="w-4 h-4" /> Log out</button>
                  <Link to="/dashboard" onClick={close} className="btn-primary flex-1">Open dashboard</Link>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={close} className="btn-secondary flex-1">Log in</Link>
                  <Link to="/signup" onClick={close} className="btn-primary flex-1">Sign up</Link>
                </>
              )}
            </div>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="hidden md:flex gap-2">
              {user ? (
                <>
                  <button onClick={handleLogout} className="btn-secondary"><LogOut className="w-4 h-4" /> Log out</button>
                  <Link to="/dashboard" className="btn-primary">Open dashboard</Link>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">Log in</Link>
                  <Link to="/signup" className="btn-primary">Sign up free</Link>
                </>
              )}
            </div>
            <button onClick={() => setOpen(!open)} className="icon-btn md:hidden" aria-label="Toggle menu">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 dark:border-night-700 bg-white dark:bg-night-900">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <Logo />
          <p className="muted text-sm">© 2026 jobtracker. Made for everyone looking for their next job.</p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
