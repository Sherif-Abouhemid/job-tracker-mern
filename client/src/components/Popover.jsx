import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// the floating box that opens under a field (used by Select, CompanyInput and DatePicker)
// it uses "fixed" position so it is never cut off inside a scrolling pop-up window,
// and opens upwards when there is no room below
const Popover = ({ open, anchorRef, onClose, children, height = 260, minWidth = 0 }) => {
  const boxRef = useRef(null);
  const [style, setStyle] = useState(null);

  // work out where to show the box (before the browser paints, so it does not jump)
  useLayoutEffect(() => {
    if (!open) return setStyle(null);
    const r = anchorRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom;
    const openUp = spaceBelow < height + 8 && r.top > spaceBelow;
    const width = Math.max(r.width, minWidth);
    const left = Math.max(8, Math.min(r.left, window.innerWidth - width - 8));
    const maxHeight = Math.min(height, (openUp ? r.top : spaceBelow) - 12);
    setStyle(openUp
      ? { left, width, maxHeight, bottom: window.innerHeight - r.top + 4 }
      : { left, width, maxHeight, top: r.bottom + 4 });
  }, [open]);

  // close when clicking somewhere else, scrolling the page or resizing the window
  useEffect(() => {
    if (!open) return;
    const clickOutside = (e) => {
      if (!boxRef.current?.contains(e.target) && !anchorRef.current?.contains(e.target)) onClose();
    };
    const scrolled = (e) => {
      if (!boxRef.current?.contains(e.target)) onClose();
    };
    document.addEventListener('mousedown', clickOutside, true);
    window.addEventListener('scroll', scrolled, true);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('mousedown', clickOutside, true);
      window.removeEventListener('scroll', scrolled, true);
      window.removeEventListener('resize', onClose);
    };
  }, [open]);

  if (!open || !style) return null;
  return (
    <div ref={boxRef} style={style} className="fixed z-[70] card p-1 shadow-lg overflow-y-auto animate-fade-in">
      {children}
    </div>
  );
};

export default Popover;
