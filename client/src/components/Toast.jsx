import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

// the small message box in the top corner (used instead of alert())
// any page can show one with showMessage('text') from utils.js
const Toast = () => {
  const [message, setMessage] = useState(null);

  // listen for showMessage() calls
  useEffect(() => {
    const show = (e) => setMessage(e.detail);
    window.addEventListener('show-message', show);
    return () => window.removeEventListener('show-message', show);
  }, []);

  // hide the message by itself after 4 seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [message]);

  if (!message) return null;
  const success = message.type === 'success';
  return (
    <div className="fixed top-4 inset-x-4 sm:left-auto sm:right-6 sm:w-96 z-[60]">
      <div role="status" className="card flex items-start gap-3 p-4 shadow-lg animate-fade-in">
        {success
          ? <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          : <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
        <div className="flex-1 text-sm">
          <p className="font-semibold">{success ? 'Done' : 'Something went wrong'}</p>
          <p className="muted mt-0.5">{message.text}</p>
        </div>
        <button onClick={() => setMessage(null)} className="muted hover:text-stone-800 dark:hover:text-white" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
