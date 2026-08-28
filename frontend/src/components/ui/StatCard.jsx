import { motion } from "framer-motion";
import CountUp from "react-countup";
import { TrendingUp } from "lucide-react";

const colors = {
  blue: "from-blue-500 to-cyan-500",
  green: "from-green-500 to-emerald-500",
  emerald: "from-emerald-500 to-lime-500",
  orange: "from-orange-500 to-yellow-500",
  purple: "from-purple-500 to-violet-500",
  pink: "from-pink-500 to-rose-500",
  red: "from-red-500 to-orange-500",
  indigo: "from-indigo-500 to-blue-500",
  cyan: "from-cyan-500 to-sky-500",
};

export default function StatCard({
  title,
  value,
  color = "blue",
  icon = "📊",
}) {
  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
      }}
      transition={{
        duration: 0.25,
      }}
      className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white dark:bg-slate-900 shadow-xl transition-all"
    >
      {/* Glow */}

      <div
        className={`absolute -right-12 -top-12 h-36 w-36 rounded-full bg-gradient-to-r ${colors[color]} opacity-20 blur-3xl`}
      />

      <div className="relative p-7">

        <div className="flex items-start justify-between">

          <div>

            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>

            <h2 className="mt-5 text-5xl font-black text-slate-900 dark:text-white">

              <CountUp
                end={Number(value) || 0}
                duration={1.8}
              />

            </h2>

          </div>

          <div
            className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${colors[color]} text-3xl shadow-lg transition duration-300 group-hover:rotate-6 group-hover:scale-110`}
          >
            {icon}
          </div>

        </div>

        <div className="mt-8 flex items-center justify-between">

          <div className="flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1">

            <TrendingUp
              size={16}
              className="text-emerald-500"
            />

            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
              +12%
            </span>

          </div>

          <span className="text-sm text-slate-400">
            vs last month
          </span>

        </div>

      </div>
    </motion.div>
  );
}