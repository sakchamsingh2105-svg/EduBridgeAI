import { motion } from "framer-motion";
import { SparklesIcon } from "@heroicons/react/24/solid";

export default function SidebarLogo() {
  return (
    <div className="relative border-b border-slate-200 px-7 py-7 dark:border-slate-800">

      {/* Glow */}

      <div className="absolute -left-10 top-0 h-32 w-32 rounded-full bg-blue-500/20 blur-3xl" />

      <div className="relative flex items-center gap-4">

        {/* Logo */}

        <motion.div
          animate={{
            rotate: [0, 10, -10, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 6,
          }}
          className="
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-2xl

            bg-gradient-to-br
            from-cyan-400
            via-blue-500
            to-indigo-600

            shadow-xl
          "
        >
          <SparklesIcon className="h-8 w-8 text-white" />
        </motion.div>

        {/* Brand */}

        <div>

          <h1
            className="
              bg-gradient-to-r
              from-cyan-400
              via-blue-500
              to-violet-500
              bg-clip-text
              text-3xl
              font-black
              tracking-tight
              text-transparent
            "
          >
            EduBridgeAI
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            AI College Admission Platform
          </p>

          {/* Live Badge */}

          <div className="mt-3 flex items-center gap-2">

            <span className="relative flex h-3 w-3">

              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>

              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500"></span>

            </span>

            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-500">
              AI LIVE
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}