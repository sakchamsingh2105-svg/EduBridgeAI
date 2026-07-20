import { Link } from "react-router-dom";

export default function QuickAction({
  icon,
  title,
  to,
}) {
  return (
    <Link
      to={to}
      className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition text-center"
    >
      <div className="text-5xl mb-4">
        {icon}
      </div>

      <h2 className="font-bold text-lg">
        {title}
      </h2>
    </Link>
  );
}