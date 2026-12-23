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

// today's date as "YYYY-MM-DD" in the user's own time zone
// (toISOString() uses UTC, which is still "yesterday" after midnight in Cairo)
export const localDateKey = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// name of the field next to an input (the text of its <label>)
const findLabel = (field) => {
  for (let node = field; node && node !== field.form; node = node.parentElement) {
    for (let prev = node.previousElementSibling; prev; prev = prev.previousElementSibling) {
      if (prev.tagName === 'LABEL') return prev.textContent.replace('*', '').trim();
    }
  }
  return 'This field';
};

// shows our own message instead of the browser's "Please fill out this field" bubble
// used on every form: <form onSubmit={...} onInvalidCapture={handleInvalid}>
let lastInvalid = 0;
export const handleInvalid = (e) => {
  e.preventDefault();
  if (Date.now() - lastInvalid < 300) return; // only talk about the first wrong field
  lastInvalid = Date.now();
  const field = e.target;
  const label = findLabel(field);
  let text = field.validationMessage;
  if (field.validity.valueMissing) text = `${label} is required`;
  else if (field.validity.typeMismatch) text = `Please enter a valid ${label.toLowerCase()}`;
  else if (field.validity.tooShort) text = `${label} must be at least ${field.minLength} characters`;
  else if (field.validity.rangeUnderflow) text = `${label} can't be less than ${field.min}`;
  field.focus();
  showMessage(text, 'error');
};
