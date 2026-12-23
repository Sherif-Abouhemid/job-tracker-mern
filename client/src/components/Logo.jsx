import { Link } from 'react-router-dom';

// simple wordmark: "jobtracker." in a warm serif
const Logo = ({ to = '/' }) => (
  <Link to={to} className="font-display text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-none">
    jobtracker<span className="text-brand-500">.</span>
  </Link>
);

export default Logo;
