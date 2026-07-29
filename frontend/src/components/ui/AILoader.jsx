export default function AILoader({
  title = "Loading...",
  subtitle = "",
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16">

      <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>

      <h2 className="mt-8 text-2xl font-bold text-slate-900 dark:text-white">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-3 text-slate-600 dark:text-slate-300 text-center max-w-xl">
          {subtitle}
        </p>
      )}

    </div>
  );
}