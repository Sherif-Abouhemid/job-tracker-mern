const colors = {
  applied: 'bg-stone-100 text-stone-700 ring-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-600',
  interview: 'bg-amber-50 text-amber-800 ring-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-700',
  offer: 'bg-emerald-50 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-700',
  rejected: 'bg-rose-50 text-rose-800 ring-rose-300 dark:bg-rose-900/30 dark:text-rose-300 dark:ring-rose-700',
  pending: 'bg-amber-50 text-amber-800 ring-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-700',
  passed: 'bg-emerald-50 text-emerald-800 ring-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-700',
  failed: 'bg-rose-50 text-rose-800 ring-rose-300 dark:bg-rose-900/30 dark:text-rose-300 dark:ring-rose-700',
  admin: 'bg-brand-100 text-brand-800 ring-brand-300 dark:bg-brand-900/40 dark:text-brand-200 dark:ring-brand-700',
  user: 'bg-stone-100 text-stone-700 ring-stone-300 dark:bg-stone-800 dark:text-stone-300 dark:ring-stone-600',
};

// used by charts and the Kanban board
// eslint-disable-next-line react-refresh/only-export-components
export const statusDot = {
  applied: 'bg-stone-400',
  interview: 'bg-amber-500',
  offer: 'bg-emerald-500',
  rejected: 'bg-rose-500',
};

const StatusBadge = ({ value }) => {
  if (!value) return null;
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ring-1 ring-inset ${colors[value] || colors.applied}`}>
      {value}
    </span>
  );
};

export default StatusBadge;
