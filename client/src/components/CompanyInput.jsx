import { useRef, useState } from 'react';
import { Building2, Plus } from 'lucide-react';
import Popover from './Popover';

// text box with company suggestions in the site's style (used instead of <datalist>)
// you can pick a saved company or type a new name
const CompanyInput = ({ name, value, onChange, options, placeholder, required = false }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef(null);

  // saved companies that contain what was typed
  const matches = options.filter((o) => o.toLowerCase().includes(value.trim().toLowerCase()));
  const isNew = value.trim() !== '' && !options.some((o) => o.toLowerCase() === value.trim().toLowerCase());

  const handleChange = (e) => {
    onChange(e);
    setOpen(true);
    setActive(-1);
  };

  const choose = (company) => {
    onChange({ target: { name, value: company } });
    setOpen(false);
    inputRef.current.focus();
  };

  // keyboard: arrows move through the list, Enter picks, Escape closes
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive(Math.min(active + 1, matches.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(active - 1, 0));
    } else if (e.key === 'Enter' && open && active >= 0 && matches[active]) {
      e.preventDefault();
      choose(matches[active]);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <div className="relative mb-3">
      <input
        ref={inputRef}
        type="text"
        name={name}
        value={value}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        className="input !mb-0"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
      />
      <Popover open={open && (matches.length > 0 || isNew)} anchorRef={inputRef} onClose={() => setOpen(false)}>
        <ul ref={(list) => active >= 0 && list?.children[active]?.scrollIntoView({ block: 'nearest' })} role="listbox">
          {matches.map((company, i) => (
            <li
              key={company}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(company)}
              className={`menu-item justify-start ${i === active ? 'menu-item-active' : ''}`}
            >
              <Building2 className="w-4 h-4 shrink-0 muted" />
              <span className="truncate">{company}</span>
            </li>
          ))}
        </ul>
        {isNew && (
          <p className={`flex items-center gap-2 px-3 py-2 text-xs muted ${matches.length ? 'border-t border-stone-100 dark:border-night-700 mt-1' : ''}`}>
            <Plus className="w-3.5 h-3.5 shrink-0" /> &quot;{value.trim()}&quot; will be added as a new company
          </p>
        )}
      </Popover>
    </div>
  );
};

export default CompanyInput;
