import { motion } from "framer-motion";

const colors = {
  blue: {
    gradient: "from-blue-500 to-indigo-600",
    dot: "bg-blue-500",
  },
  green: {
    gradient: "from-green-500 to-emerald-600",
    dot: "bg-green-500",
  },
  purple: {
    gradient: "from-purple-500 to-violet-600",
    dot: "bg-purple-500",
  },
  orange: {
    gradient: "from-orange-500 to-red-500",
    dot: "bg-orange-500",
  },
  red: {
    gradient: "from-red-500 to-pink-600",
    dot: "bg-red-500",
  },
};

export default function ActivityItem({
  icon,
  title,
  subtitle,
  color = "blue",
  time = "Today",
  last = false,
}) {
  const theme = colors[color] || colors.blue;

  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
      }}
      transition={{
        duration: 0.4,
      }}
      viewport={{
        once: true,
      }}
      whileHover={{
        x: 6,
      }}
      className={`
        relative
        flex
        items-start
        gap-6
        p-7
        transition-all
        duration-300
        hover:bg-slate-50
        dark:hover:bg-slate-800/60
        ${
          !last
            ? "border-b border-slate-200 dark:border-slate-800"
            : ""
        }
      `}
    >

      {/* Timeline */}

      {!last && (
        <div className="absolute left-[54px] top-20 h-full w-0.5 bg-slate-200 dark:bg-slate-700" />
      )}

      {/* Icon */}

      <div
        className={`
          relative
          z-10
          flex
          h-16
          w-16
          items-center
          justify-center
          rounded-2xl
          bg-gradient-to-br
          ${theme.gradient}
          text-3xl
          shadow-lg
        `}
      >
        {icon}

        <span
          className={`
            absolute
            -bottom-1
            -right-1
            h-4
            w-4
            rounded-full
            border-2
            border-white
            dark:border-slate-900
            ${theme.dot}
          `}
        />
      </div>

      {/* Content */}

      <div className="flex-1">

        <div className="flex items-center justify-between gap-4">

          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {title}
          </h3>

          <span
            className="
              rounded-full
              bg-slate-100
              dark:bg-slate-800
              px-3
              py-1
              text-xs
              font-semibold
              text-slate-500
              dark:text-slate-300
            "
          >
            {time}
          </span>

        </div>

        <p className="mt-3 leading-7 text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>

      </div>

    </motion.div>
  );
}