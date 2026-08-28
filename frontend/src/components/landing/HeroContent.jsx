import { motion } from "framer-motion";
import HeroButtons from "./HeroButtons";
import HeroStats from "./HeroStats";

export default function HeroContent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="max-w-xl"
    >
      <span className="rounded-full bg-blue-600/20 px-5 py-2 text-sm text-blue-300">
        🎓 AI Powered Admission Platform
      </span>

      <h1 className="mt-8 text-6xl font-black leading-tight text-white">
        The AI Platform
        <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 bg-clip-text text-transparent">
          for College Admissions
        </span>
      </h1>

      <p className="mt-8 text-xl leading-9 text-slate-300">
        Build stronger university applications using AI-powered essay reviews,
        resume analysis, scholarship discovery, interview coaching, and
        personalized college recommendations.
      </p>

      <HeroButtons />

      <HeroStats />
    </motion.div>
  );
}