import { useRef, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import Popover from './Popover';
import { localDateKey } from '../utils';

const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// put the keyboard inside the calendar as soon as it appears
const focusOnOpen = (el) => el && el.focus({ preventScroll: true });

// "2026-12-24" -> a Date at midnight in the user's own time zone
const fromKey = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

// date box with a calendar in the site's style (used instead of <input type="date">)
// value and onChange use the same "YYYY-MM-DD" text as a normal date input
const DatePicker = ({ name, value, onChange, required = false, placeholder = 'Pick a date' }) => {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(new Date());
  const [focused, setFocused] = useState('');
  const buttonRef = useRef(null);
  const today = localDateKey();

  const openCalendar = () => {
    const start = value || today;
    setMonth(fromKey(start));
    setFocused(start);
    setOpen(true);
  };

  const choose = (key) => {
    onChange({ target: { name, value: key } });
    setOpen(false);
    buttonRef.current.focus();
  };

  // move the highlighted day (and the month with it)
  const moveFocus = (days) => {
    const d = fromKey(focused);
    d.setDate(d.getDate() + days);
    setFocused(localDateKey(d));
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const changeMonth = (n) => {
    const m = new Date(month.getFullYear(), month.getMonth() + n, 1);
    setMonth(m);
    setFocused(localDateKey(m));
  };

  // keyboard: arrows move by day or week, Page Up/Down by month, Enter picks, Escape closes
  const handleKeyDown = (e) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (moves[e.key]) {
      e.preventDefault();
      moveFocus(moves[e.key]);
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      changeMonth(e.key === 'PageUp' ? -1 : 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(focused);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      buttonRef.current.focus();
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  // the 6 weeks shown in the calendar (weeks start on Sunday, like the Interviews page)
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const days = [];
  for (let k = 0; k < 42; k++) {
    days.push(new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay() + k));
  }

  const label = value
    ? fromKey(value).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
    : placeholder;

  return (
    <div className="relative mb-3">
      <button
        type="button"
        ref={buttonRef}
        onClick={() => (open ? setOpen(false) : openCalendar())}
        onKeyDown={(e) => e.key === 'ArrowDown' && (e.preventDefault(), openCalendar())}
        className="input !mb-0 flex items-center justify-between gap-2 text-left"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className={`truncate ${value ? '' : 'text-stone-400 dark:text-stone-500'}`}>{label}</span>
        <CalendarDays className="w-4 h-4 shrink-0 muted" />
      </button>

      {/* invisible copy of the value so the form can still check "required" */}
      {required && (
        <input tabIndex={-1} aria-hidden="true" required value={value} onChange={() => {}} onFocus={() => buttonRef.current.focus()} className="absolute inset-0 opacity-0 pointer-events-none" />
      )}

      <Popover open={open} anchorRef={buttonRef} onClose={() => setOpen(false)} height={390} minWidth={280}>
        <div ref={focusOnOpen} tabIndex={0} onKeyDown={handleKeyDown} className="p-2 outline-none" role="dialog" aria-label="Choose a date">
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => changeMonth(-1)} className="icon-btn !w-8 !h-8" aria-label="Previous month"><ChevronLeft className="w-4 h-4" /></button>
            <p className="font-semibold text-sm">{month.toLocaleString('en', { month: 'long', year: 'numeric' })}</p>
            <button type="button" onClick={() => changeMonth(1)} className="icon-btn !w-8 !h-8" aria-label="Next month"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <div className="grid grid-cols-7 text-center text-xs font-medium muted mb-1">
            {WEEK_DAYS.map((d) => <span key={d} className="py-1">{d}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {days.map((d) => {
              const key = localDateKey(d);
              const inMonth = d.getMonth() === month.getMonth();
              let style = 'hover:bg-stone-100 dark:hover:bg-night-700';
              if (key === value) style = 'bg-brand-600 text-white font-semibold';
              else if (key === focused) style = 'bg-brand-50 text-brand-800 dark:bg-night-700 dark:text-white';
              return (
                <button
                  type="button"
                  key={key}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(key)}
                  className={`h-9 rounded-lg text-sm transition ${style} ${inMonth ? '' : 'opacity-40'} ${key === today && key !== value ? 'ring-1 ring-inset ring-brand-500' : ''}`}
                  aria-label={d.toDateString()}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          <div className="flex justify-between mt-2 pt-2 border-t border-stone-100 dark:border-night-700">
            <button type="button" onClick={() => choose(today)} className="text-sm font-medium text-brand-700 dark:text-brand-300 hover:underline px-1">Today</button>
            {!required && value && (
              <button type="button" onClick={() => choose('')} className="text-sm muted hover:underline px-1">Clear</button>
            )}
          </div>
        </div>
      </Popover>
    </div>
  );
};

export default DatePicker;
