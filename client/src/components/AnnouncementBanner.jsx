import { useState, useEffect } from 'react';
import { Megaphone, X } from 'lucide-react';
import axios from 'axios';

const colors = {
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-900/30 dark:text-sky-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-100',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-100',
};

// shows the admin's active announcements at the top of every logged-in page
// closing one remembers its id in localStorage, so it stays closed
const AnnouncementBanner = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [closed, setClosed] = useState(JSON.parse(localStorage.getItem('closedAnnouncements') || '[]'));

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await axios.get('/announcements/getactive');
      setAnnouncements(response.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const close = (id) => {
    const list = [...closed, id];
    setClosed(list);
    localStorage.setItem('closedAnnouncements', JSON.stringify(list));
  };

  const visible = announcements.filter((a) => !closed.includes(a._id));
  if (visible.length === 0) return null;

  return (
    <div className="space-y-2 mb-6">
      {visible.map((a) => (
        <div key={a._id} className={`flex items-start gap-3 rounded-xl border p-4 animate-fade-in ${colors[a.type] || colors.info}`}>
          <Megaphone className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0 text-sm">
            <p className="font-semibold">{a.title}</p>
            <p className="opacity-90 whitespace-pre-line">{a.message}</p>
          </div>
          <button onClick={() => close(a._id)} className="opacity-60 hover:opacity-100" aria-label="Close announcement"><X className="w-4 h-4" /></button>
        </div>
      ))}
    </div>
  );
};

export default AnnouncementBanner;
