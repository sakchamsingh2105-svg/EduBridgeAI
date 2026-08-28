import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const priorityColors = {
  High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  Medium:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  Low: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

const accentColors = {
  High: "from-red-500 to-pink-500",
  Medium: "from-yellow-500 to-orange-500",
  Low: "from-green-500 to-emerald-500",
};

export default function RecommendationCard({
  title,
  text,
  icon,
  priority,
  actionRoute,
  actionLabel = "Take Action",
}) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (!actionRoute) {
      console.warn(
        `RecommendationCard: No actionRoute provided for "${title}".`
      );
      return;
    }

    navigate(actionRoute);
  };

  const importance =
    priority === "High"
      ? "100%"
      : priority === "Medium"
      ? "70%"
      : "40%";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
      }}
      viewport={{
        once: true,
      }}
      whileHover={{
        y: -6,
      }}
      className="
        relative
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        dark:border-slate-800
        bg-white
        dark:bg-slate-900
        shadow-lg
        hover:shadow-2xl
        transition-all
      "
    >
      {/* Gradient Strip */}

      <div
        className={`h-2 w-full bg-gradient-to-r ${
          accentColors[priority] || accentColors.Low
        }`}
      />

      <div className="p-7">
        {/* Header */}

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="text-5xl" aria-hidden="true">
              {icon}
            </div>

            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {title}
              </h3>

              <span
                className={`
                  inline-flex
                  mt-3
                  rounded-full
                  px-3
                  py-1
                  text-xs
                  font-bold
                  ${priorityColors[priority] || priorityColors.Low}
                `}
              >
                {priority} Priority
              </span>
            </div>
          </div>
        </div>

        {/* Description */}

        <p className="mt-6 leading-8 text-slate-600 dark:text-slate-300 text-lg">
          {text}
        </p>

        {/* Progress */}

        <div className="mt-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Recommendation Importance
            </span>

            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {importance}
            </span>
          </div>

          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${
                accentColors[priority] || accentColors.Low
              }`}
              style={{
                width: importance,
              }}
            />
          </div>
        </div>

        {/* Action Button */}

        <button
          type="button"
          onClick={handleAction}
          disabled={!actionRoute}
          aria-label={`${actionLabel}: ${title}`}
          className={`
            mt-8
            w-full
            rounded-2xl
            bg-gradient-to-r
            ${accentColors[priority] || accentColors.Low}
            py-3
            font-bold
            text-white
            transition-all
            duration-200
            hover:scale-[1.02]
            hover:shadow-lg
            active:scale-[0.98]
            focus:outline-none
            focus:ring-4
            focus:ring-blue-300
            dark:focus:ring-blue-800
            disabled:opacity-50
            disabled:cursor-not-allowed
            disabled:hover:scale-100
          `}
        >
          {actionLabel} →
        </button>
      </div>
    </motion.div>
  );
}