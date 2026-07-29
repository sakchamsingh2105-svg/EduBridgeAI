const colors = {
  blue: "from-blue-500 to-blue-700",
  green: "from-green-500 to-green-700",
  emerald: "from-emerald-500 to-emerald-700",
  orange: "from-orange-500 to-orange-700",
  purple: "from-purple-500 to-purple-700",
  pink: "from-pink-500 to-pink-700",
  red: "from-red-500 to-red-700",
  indigo: "from-indigo-500 to-indigo-700",
  cyan: "from-cyan-500 to-cyan-700",
};

export default function StatCard({
  title,
  value,
  color = "blue",
  icon = "📊",
}) {
  return (
    <div
      className="
      group
      rounded-3xl
      bg-white
      dark:bg-slate-900
      border
      border-slate-200
      dark:border-slate-800
      p-7
      shadow-lg
      hover:shadow-2xl
      transition-all
      duration-300
      hover:-translate-y-1
    "
    >
      <div className="flex items-center justify-between">

        <div>

          <p className="text-slate-500 dark:text-slate-400 text-sm uppercase tracking-wide">

            {title}

          </p>

          <h2 className="mt-4 text-5xl font-bold text-slate-900 dark:text-white">

            {value}

          </h2>

        </div>

        <div
          className={`
            h-16
            w-16
            rounded-2xl
            bg-gradient-to-br
            ${colors[color]}
            flex
            items-center
            justify-center
            text-3xl
            shadow-lg
            group-hover:scale-110
            transition
          `}
        >
          {icon}
        </div>

      </div>

    </div>
  );
}