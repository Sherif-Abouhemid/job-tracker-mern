import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

// dark mode button: adds or removes the "dark" class on the <html> tag (Tailwind's dark: styles use it)
// and remembers the choice in localStorage
const ThemeToggle = () => {
  const [dark, setDark] = useState(document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const newDark = !dark;
    document.documentElement.classList.toggle('dark', newDark);
    localStorage.setItem('theme', newDark ? 'dark' : 'light');
    setDark(newDark);
  };

  return (
    <button onClick={toggleTheme} className="icon-btn" aria-label="Toggle dark mode" title={dark ? 'Light mode' : 'Dark mode'}>
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
};

export default ThemeToggle;
