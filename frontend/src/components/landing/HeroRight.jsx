import { motion } from "framer-motion";
import {
  Brain,
  FileText,
  Award,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

export default function HeroRight() {
  return (
    <div className="relative flex justify-center">

      {/* AI Mentor */}

      <motion.div
        animate={{ y: [-12, 12, -12] }}
        transition={{
          duration: 6,
          repeat: Infinity,
        }}
        className="absolute left-0 top-10 z-30 hidden rounded-3xl border border-cyan-500/20 bg-cyan-500/10 p-5 backdrop-blur-xl lg:block"
      >
        <Brain
          className="mb-2 text-cyan-400"
          size={28}
        />

        <p className="text-sm text-cyan-300">
          AI Mentor
        </p>

        <h3 className="mt-2 text-2xl font-bold text-white">
          Online
        </h3>
      </motion.div>

      {/* Dashboard */}

      <motion.div
        animate={{ y: [-10, 10, -10] }}
        transition={{
          duration: 8,
          repeat: Infinity,
        }}
        className="relative z-20 ml-0 w-full max-w-lg rounded-[34px] border border-white/10 bg-white/5 p-8 backdrop-blur-2xl shadow-[0_0_80px_rgba(37,99,235,.25)] lg:ml-20"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-slate-400">
              AI Admission Score
            </p>

            <h2 className="mt-2 text-6xl font-black text-white">
              91
            </h2>
          </div>

          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 shadow-xl">
            <GraduationCap
              size={42}
              className="text-white"
            />
          </div>
        </div>

        <div className="mt-10 space-y-5">
          <Card
            icon={<FileText size={22} />}
            title="Resume Score"
            value="95%"
          />

          <Card
            icon={<Sparkles size={22} />}
            title="Essay Rating"
            value="A+"
          />

          <Card
            icon={<Award size={22} />}
            title="Scholarships"
            value="26"
          />

          <Card
            icon={<ArrowUpRight size={22} />}
            title="Applications"
            value="12"
          />
        </div>
      </motion.div>

      {/* MIT */}

      <motion.div
        animate={{
          y: [10, -10, 10],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
        }}
        className="absolute bottom-10 right-0 z-30 hidden rounded-3xl border border-violet-500/20 bg-violet-500/10 p-5 backdrop-blur-xl lg:block"
      >
        <Award
          size={28}
          className="mb-2 text-violet-400"
        />

        <p className="text-sm text-violet-300">
          Dream University
        </p>

        <h3 className="mt-2 text-2xl font-bold text-white">
          MIT
        </h3>
      </motion.div>

    </div>
  );
}

function Card({
  icon,
  title,
  value,
}) {
  return (
    <motion.div
      whileHover={{
        scale: 1.03,
      }}
      className="flex items-center justify-between rounded-2xl bg-white/5 p-5"
    >
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-white/10 p-3 text-cyan-400">
          {icon}
        </div>

        <p className="text-slate-300">
          {title}
        </p>
      </div>

      <h3 className="text-2xl font-bold text-white">
        {value}
      </h3>
    </motion.div>
  );
}