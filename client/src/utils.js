// small helpers shared by the pages

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

export const formatDateTime = (date) =>
  date
    ? new Date(date).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    : '';

// "today", "tomorrow", "in 3 days", "5 days ago"
export const relativeDay = (date) => {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const days = Math.round((start(new Date(date)) - start(new Date())) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return days > 0 ? `In ${days} days` : `${-days} days ago`;
};

export const daysUntil = (date) => (new Date(date) - new Date()) / 86400000;

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');

export const STATUSES = ['applied', 'interview', 'offer', 'rejected'];

// reads the error message the server sent back (for example "Please login first")
export const errorMessage = (error) =>
  (error.response && error.response.data && error.response.data.message) || error.message;

// shows a friendly message box instead of alert()
// type is 'success' (green check mark) or 'error' (red)
export const showMessage = (text, type = 'success') => {
  window.dispatchEvent(new CustomEvent('show-message', { detail: { text, type } }));
};
