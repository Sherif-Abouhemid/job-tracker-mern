import { useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import Popover from './Popover';

// drop-down list in the site's style (used instead of the browser's <select>)
// options look like [{ value: 'applied', label: 'Applied' }]
// onChange gets { target: { name, value } }, the same shape as a normal input,
// so the page's usual handleChange works with it
const Select = ({ name, value, onChange, options, placeholder = 'Choose...', required = false, small = false, className = 'mb-3', startAt }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const buttonRef = useRef(null);
  const selected = options.find((o) => o.value === value);

  const openList = () => {
    const current = options.findIndex((o) => o.value === (selected ? value : startAt));
    setActive(Math.max(0, current));
    setOpen(true);
  };

  const choose = (option) => {
    onChange({ target: { name, value: option.value } });
    setOpen(false);
    buttonRef.current.focus();
  };

  // keyboard: arrows move, Enter or Space picks, Escape closes, a letter jumps to it
  const handleKeyDown = (e) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(Math.min(active + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(active - 1, 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    } else if (e.key.length === 1) {
      const next = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      const first = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (next !== -1 || first !== -1) setActive(next !== -1 ? next : first);
    }
  };

  const buttonClass = small
    ? 'w-full flex items-center justify-between gap-2 text-xs rounded-md border border-stone-200 dark:border-night-600 bg-transparent px-2 py-1'
    : 'input !mb-0 flex items-center justify-between gap-2 text-left';

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        ref={buttonRef}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={buttonClass}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={`truncate ${selected ? '' : 'text-stone-400 dark:text-stone-500'}`}>{selected ? selected.label : placeholder}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* invisible copy of the value so the form can still check "required" */}
      {required && (
        <input tabIndex={-1} aria-hidden="true" required value={value} onChange={() => {}} onFocus={() => buttonRef.current.focus()} className="absolute inset-0 opacity-0 pointer-events-none" />
      )}

      <Popover open={open} anchorRef={buttonRef} onClose={() => setOpen(false)}>
        {/* the ref keeps the highlighted option scrolled into view */}
        <ul ref={(list) => list?.children[active]?.scrollIntoView({ block: 'nearest' })} role="listbox">
          {options.map((o, i) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(o)}
              className={`menu-item ${small ? 'text-xs' : ''} ${i === active ? 'menu-item-active' : ''}`}
            >
              <span className="truncate">{o.label}</span>
              {o.value === value && <Check className="w-4 h-4 shrink-0 text-brand-600 dark:text-brand-300" />}
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
};

export default Select;
