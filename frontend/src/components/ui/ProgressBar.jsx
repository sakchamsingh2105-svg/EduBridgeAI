export default function ProgressBar({
  value,
  color = "bg-blue-600",
}) {
  return (
    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3">
      <div
        className={`${color} h-3 rounded-full transition-all duration-700`}
        style={{
          width: `${value}%`,
        }}
      />
    </div>
  );
}