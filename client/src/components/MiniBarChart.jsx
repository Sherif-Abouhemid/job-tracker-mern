// small column chart, one column per week (used on the admin dashboard)
// data looks like [{ label: '14 Dec', value: 3 }]
const MiniBarChart = ({ title, data, unit }) => {
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <p className="text-sm font-medium">{title}</p>
        <p className="muted text-xs">{total} in 8 weeks</p>
      </div>
      <div className="flex items-end gap-1.5 h-32 border-b border-stone-200 dark:border-night-700">
        {data.map((d) => (
          <div key={d.label} className="group relative flex-1 h-full flex items-end cursor-default">
            {/* the column: its height is the value compared to the biggest week */}
            <div
              className={`w-full rounded-t ${d.value ? 'bg-brand-500 group-hover:bg-brand-700 dark:bg-brand-400 dark:group-hover:bg-brand-300' : 'bg-stone-200 dark:bg-night-700'} transition-colors`}
              style={{ height: d.value ? `${(d.value / max) * 100}%` : '2px', minHeight: d.value ? '4px' : undefined }}
            />
            {/* the label that shows when you hover the column */}
            <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block whitespace-nowrap card px-2 py-1 text-xs shadow-lg z-10">
              <b>{d.value}</b> {unit} · week of {d.label}
            </span>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 mt-1.5">
        {data.map((d, i) => (
          <span key={d.label} className="flex-1 text-center text-[10px] muted truncate">{i % 2 === 1 ? d.label : ''}</span>
        ))}
      </div>
    </div>
  );
};

export default MiniBarChart;
