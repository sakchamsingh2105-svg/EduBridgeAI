export default function DashboardCard({
  title,
  value,
  icon,
  color = "blue",
  children,
}) {
  return (
    <div
      className={`bg-white rounded-2xl shadow-lg border-l-8 border-${color}-500 p-6`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 font-semibold">
            {title}
          </p>

          <h2 className="text-3xl font-bold mt-2">
            {value}
          </h2>
        </div>

        <div className="text-5xl">
          {icon}
        </div>
      </div>

      {children}
    </div>
  );
}