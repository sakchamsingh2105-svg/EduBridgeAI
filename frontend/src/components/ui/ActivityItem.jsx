export default function ActivityItem({
  icon,
  title,
  subtitle,
  last = false,
}) {
  return (
    <div
      className={`
        flex
        items-center
        gap-5
        p-6
        transition-all
        duration-300
        hover:bg-slate-50
        dark:hover:bg-slate-800
        ${
          !last
            ? "border-b border-slate-200 dark:border-slate-800"
            : ""
        }
      `}
    >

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
          text-2xl
          shadow-md
        "
      >
        {icon}
      </div>

      <div>

        <h3 className="font-bold text-lg text-slate-900 dark:text-white">
          {title}
        </h3>

        <p className="mt-1 text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>

      </div>

    </div>
  );
}