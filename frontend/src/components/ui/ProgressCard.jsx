import { motion } from "framer-motion";
import CountUp from "react-countup";
import { CheckCircle2 } from "lucide-react";

export default function ProgressCard({
  title,
  current,
  target,
  color,
  icon = "📊",
}) {
  const percent = Math.min(
    100,
    Math.round((current / target) * 100)
  );

  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
      }}
      transition={{
        duration: 0.25,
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
      shadow-xl
    "
    >
      {/* Glow */}

      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="relative p-7">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>

            <h2 className="mt-3 text-4xl font-black text-slate-900 dark:text-white">

              <CountUp
                end={current}
                duration={1.5}
              />

              <span className="text-slate-400">
                /
              </span>

              {target}

            </h2>

          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-3xl shadow-lg">
            {icon}
          </div>

        </div>

        {/* Progress */}

        <div className="mt-8">

          <div className="mb-3 flex items-center justify-between">

            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Progress
            </span>

            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {percent}%
            </span>

          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">

            <motion.div
              initial={{
                width: 0,
              }}
              animate={{
                width: `${percent}%`,
              }}
              transition={{
                duration: 1.2,
              }}
              className={`${color} h-full rounded-full`}
            />

          </div>

        </div>

        {/* Footer */}

        <div className="mt-6 flex items-center justify-between">

          <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">

            <CheckCircle2
              size={16}
              className="text-emerald-500"
            />

            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              On Track
            </span>

          </div>

          <span className="text-sm text-slate-400">
            Goal: {target}
          </span>

        </div>

      </div>

    </motion.div>
  );
}