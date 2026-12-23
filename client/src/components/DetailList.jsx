// label / value rows inside the "View" popups
const DetailList = ({ rows }) => (
  <dl className="divide-y divide-stone-100 dark:divide-night-700">
    {rows.map(([label, value]) => (
      <div key={label} className="py-2.5 flex justify-between gap-6">
        <dt className="muted text-sm">{label}</dt>
        <dd className="text-sm font-medium text-right break-words">{value || '-'}</dd>
      </div>
    ))}
  </dl>
);

export default DetailList;
