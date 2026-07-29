export default function ProgressCard({
  title,
  current,
  target,
  color,
  icon = "📊",
}) {
  const percent = Math.min(
    100,
    Math.round((current / target) * 100)
  );

  return (
    <div
      className="
      bg-white
      dark:bg-slate-900
      border
      border-slate-200
      dark:border-slate-800
      rounded-3xl
      shadow-lg
      p-7
      hover:shadow-2xl
      transition-all
      duration-300
      hover:-translate-y-1
    "
    >

      <div className="flex justify-between items-center">

        <div>

          <h3 className="text-xl font-bold text-slate-900 dark:text-white">

            {title}

          </h3>

          <p className="mt-2 text-slate-500 dark:text-slate-400">

            {current} / {target}

          </p>

        </div>

        <div className="text-4xl">

          {icon}

        </div>

      </div>

      <div className="mt-6 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">

        <div
          className={`${color} h-full transition-all duration-700`}
          style={{
            width: `${percent}%`,
          }}
        />

      </div>

      <div className="flex justify-between mt-4">

        <span className="text-sm text-slate-500 dark:text-slate-400">

          Progress

        </span>

        <span className="font-bold text-slate-900 dark:text-white">

          {percent}%

        </span>

      </div>

    </div>
  );
}