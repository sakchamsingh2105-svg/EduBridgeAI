import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function FeatureCard({
  title,
  description,
  icon,
  color = "from-blue-500 to-indigo-600",
  link,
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
    >
      <Link
        to={link}
        className="
          group
          relative
          overflow-hidden
          rounded-3xl
          border
          border-slate-200
          dark:border-slate-800
          bg-white
          dark:bg-slate-900
          p-7
          shadow-xl
          transition-all
        "
      >
        {/* Glow */}

        <div
          className={`absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-r ${color} opacity-20 blur-3xl`}
        />

        <div className="relative">

          <div
            className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r ${color} text-3xl shadow-lg transition duration-300 group-hover:rotate-6 group-hover:scale-110`}
          >
            {icon}
          </div>

          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-4 leading-7 text-slate-500 dark:text-slate-400">
            {description}
          </p>

          <div className="mt-8 flex items-center font-semibold text-cyan-600 dark:text-cyan-400">

            Open Tool

            <ArrowRight
              size={18}
              className="ml-2 transition-transform duration-300 group-hover:translate-x-2"
            />

          </div>

        </div>

      </Link>
    </motion.div>
  );
}