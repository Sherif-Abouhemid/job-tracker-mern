const EmptyState = ({ icon: Icon, title, text, action }) => (
  <div className="card p-10 text-center">
    {Icon && (
      <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-50 dark:bg-night-700 flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-brand-600 dark:text-brand-300" />
      </div>
    )}
    <h3 className="font-semibold text-lg">{title}</h3>
    {text && <p className="muted mt-1 mb-4">{text}</p>}
    {action}
  </div>
);

export default EmptyState;
