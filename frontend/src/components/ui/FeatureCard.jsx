import { Link } from "react-router-dom";

export default function FeatureCard({
  title,
  description,
  icon: Icon,
  color = "from-blue-500 to-indigo-600",
  link,
}) {
  return (
    <Link
      to={link}
      className="group rounded-3xl bg-white dark:bg-slate-900 shadow-lg hover:shadow-2xl transition-all duration-300 p-6 hover:-translate-y-1"
    >
      <div
        className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${color} flex items-center justify-center text-white mb-5`}
      >
        {Icon && <Icon className="w-7 h-7" />}
      </div>

      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
        {title}
      </h3>

      <p className="text-slate-500 dark:text-slate-400 mt-2">
        {description}
      </p>
    </Link>
  );
}