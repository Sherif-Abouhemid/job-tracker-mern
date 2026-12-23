import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';

// split screen used by login, signup, forgot and reset password
const AuthShell = ({ title, subtitle, children }) => (
  <div className="min-h-screen grid lg:grid-cols-2">
    <div className="hidden lg:flex flex-col justify-between bg-brand-900 text-brand-50 p-12 relative overflow-hidden">
      <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-brand-800/60" />
      <div className="absolute -left-16 bottom-10 w-72 h-72 rounded-full bg-brand-950/50" />
      <Link to="/" className="relative font-display text-2xl font-semibold tracking-tight">
        jobtracker<span className="text-brand-300">.</span>
      </Link>
      <div className="relative">
        <h2 className="font-display text-4xl font-semibold leading-tight mb-6">Every application.<br />Every interview.<br />One calm place.</h2>
        <ul className="space-y-3 text-brand-100">
          {['Kanban board for your job search', 'Interview calendar with reminders', 'Search, filter and export to Excel'].map((t) => (
            <li key={t} className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-brand-300" />{t}</li>
          ))}
        </ul>
      </div>
      <p className="relative text-sm text-brand-200">&ldquo;I finally stopped losing track of who I applied to.&rdquo;</p>
    </div>

    <div className="flex flex-col">
      <div className="flex items-center justify-between p-4 lg:justify-end">
        <div className="lg:hidden"><Logo /></div>
        <ThemeToggle />
      </div>
      <div className="flex-1 flex items-center justify-center px-4 pb-12">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="muted mt-2 mb-8">{subtitle}</p>}
          {children}
        </div>
      </div>
    </div>
  </div>
);

export default AuthShell;
