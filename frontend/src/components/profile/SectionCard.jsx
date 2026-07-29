export default function SectionCard({
  title,
  subtitle,
  icon,
  children,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 transition-all duration-300 hover:shadow-2xl">

      <div className="flex items-center gap-4 mb-8">

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center text-2xl">

          {icon}

        </div>

        <div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">

            {title}

          </h2>

          {subtitle && (

            <p className="text-slate-500 dark:text-slate-400 mt-1">

              {subtitle}

            </p>

          )}

        </div>

      </div>

      {children}

    </div>
  );
}