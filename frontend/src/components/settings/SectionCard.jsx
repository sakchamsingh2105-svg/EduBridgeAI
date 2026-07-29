export default function SectionCard({
  icon,
  title,
  subtitle,
  children,
}) {
  return (
    <div
      className="
        bg-white
        dark:bg-slate-900
        rounded-3xl
        shadow-lg
        hover:shadow-2xl
        transition-all
        duration-300
        border
        border-slate-200
        dark:border-slate-800
        overflow-hidden
      "
    >
      {/* Header */}

      <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-800">

        <div className="flex items-center gap-4">

          <div
            className="
              w-14
              h-14
              rounded-2xl
              bg-gradient-to-br
              from-blue-500
              to-indigo-600
              flex
              items-center
              justify-center
              text-3xl
              shadow-lg
            "
          >
            {icon}
          </div>

          <div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}

          </div>

        </div>

      </div>

      {/* Content */}

      <div className="p-8">
        {children}
      </div>

    </div>
  );
}