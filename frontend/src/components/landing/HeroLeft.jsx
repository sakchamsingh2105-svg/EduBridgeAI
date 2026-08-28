import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "../ui/button";

export default function HeroLeft() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 50,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.8,
      }}
      className="max-w-2xl"
    >
      {/* Badge */}

      <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-5 py-2 text-cyan-300 backdrop-blur-xl">
        <Sparkles size={18} />

        Trusted by Future Ivy League Applicants
      </div>

      {/* Heading */}

      <h1 className="mt-10 text-6xl font-black leading-tight tracking-tight text-white lg:text-7xl">
        The AI Operating System

        <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-500 bg-clip-text text-transparent">
          for College Admissions
        </span>
      </h1>

      {/* Subtitle */}

      <p className="mt-10 max-w-2xl text-xl leading-9 text-slate-300">
        Everything you need for your university applications in one
        intelligent platform. Analyze resumes, review essays,
        discover scholarships, prepare for interviews, and receive
        personalized admission guidance—all powered by AI.
      </p>

      {/* Buttons */}

      <div className="mt-12 flex flex-wrap gap-5">

        <Button
          size="lg"
          className="rounded-2xl bg-blue-600 px-8 hover:bg-blue-500"
          onClick={() => navigate("/signup")}
        >
          Get Started Free

          <ArrowRight
            className="ml-2"
            size={18}
          />
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="rounded-2xl border-white/20 bg-white/5 text-white backdrop-blur-xl hover:bg-white/10"
          onClick={() =>
            document
              .getElementById("features")
              ?.scrollIntoView({
                behavior: "smooth",
              })
          }
        >
          Watch Demo
        </Button>

      </div>

      {/* Features */}

      <div className="mt-12 grid grid-cols-2 gap-5">
        <Feature text="AI Essay Reviewer" />
        <Feature text="Resume Analyzer" />
        <Feature text="Scholarship Finder" />
        <Feature text="Interview Coach" />
      </div>

    </motion.div>
  );
}

function Feature({ text }) {
  return (
    <div className="flex items-center gap-3">
      <CheckCircle2
        size={20}
        className="text-cyan-400"
      />

      <span className="font-medium text-slate-300">
        {text}
      </span>
    </div>
  );
}