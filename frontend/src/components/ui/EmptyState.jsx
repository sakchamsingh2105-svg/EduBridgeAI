export default function EmptyState({
  icon = "📂",
  title,
  description,
}) {
  return (
    <div className="text-center py-16">

      <div className="text-6xl">
        {icon}
      </div>

      <h2 className="text-2xl font-bold mt-6">
        {title}
      </h2>

      <p className="text-slate-500 dark:text-slate-400 mt-3">
        {description}
      </p>

    </div>
  );
}