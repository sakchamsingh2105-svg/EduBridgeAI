export default function SectionHeader({
  title,
  subtitle,
  action,
}) {
  return (
    <div className="flex justify-between items-center mb-8">

      <div>

        <h2 className="text-3xl font-bold dark:text-white">
          {title}
        </h2>

        {subtitle && (
          <p className="text-slate-500 dark:text-slate-400 mt-2">
            {subtitle}
          </p>
        )}

      </div>

      {action}

    </div>
  );
}