import { motion } from "framer-motion";
import {
  UserRound,
  BrainCircuit,
  BarChart3,
  GraduationCap,
  ArrowDown,
} from "lucide-react";

const steps = [
  {
    icon: UserRound,
    title: "Create Your Profile",
    description:
      "Add your academics, SAT score, extracurriculars, achievements, and dream universities.",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: BrainCircuit,
    title: "AI Reviews Everything",
    description:
      "Improve essays, optimize resumes, discover scholarships, and prepare for interviews using AI.",
    color: "from-violet-500 to-indigo-600",
  },
  {
    icon: BarChart3,
    title: "Track Your Progress",
    description:
      "Monitor admission readiness, application progress, deadlines, and AI recommendations.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: GraduationCap,
    title: "Get Into Your Dream University",
    description:
      "Submit stronger applications with confidence using personalized AI guidance.",
    color: "from-emerald-500 to-teal-500",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-slate-950 py-32">

      <div className="mx-auto max-w-7xl px-8">

        {/* Heading */}

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: .6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-5xl font-black text-white">
            How EduBridgeAI Works
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-xl leading-9 text-slate-400">
            Four simple steps to transform your university application using
            powerful AI tools.
          </p>

        </motion.div>

        {/* Timeline */}

        <div className="relative mt-24">

          <div className="absolute left-1/2 top-0 hidden h-full w-[2px] -translate-x-1/2 bg-gradient-to-b from-cyan-500 via-blue-500 to-violet-600 lg:block" />

          <div className="space-y-20">

            {steps.map((step, index) => {

              const Icon = step.icon;

              return (
                <motion.div
                  key={step.title}
                  initial={{
                    opacity: 0,
                    x: index % 2 === 0 ? -60 : 60,
                  }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    duration: .6,
                  }}
                  viewport={{ once: true }}
                  className={`flex flex-col items-center gap-10 lg:flex-row ${
                    index % 2 === 1
                      ? "lg:flex-row-reverse"
                      : ""
                  }`}
                >

                  {/* Card */}

                  <motion.div
                    whileHover={{
                      y: -8,
                    }}
                    className="w-full rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl lg:w-[45%]"
                  >

                    <div
                      className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r ${step.color}`}
                    >
                      <Icon
                        size={30}
                        className="text-white"
                      />
                    </div>

                    <h3 className="text-3xl font-bold text-white">
                      {step.title}
                    </h3>

                    <p className="mt-5 leading-8 text-slate-400">
                      {step.description}
                    </p>

                  </motion.div>

                  {/* Center Circle */}

                  <div className="relative z-10 hidden lg:flex">

                    <div
                      className={`flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r ${step.color} shadow-[0_0_40px_rgba(37,99,235,.4)]`}
                    >
                      <span className="text-2xl font-black text-white">
                        {index + 1}
                      </span>
                    </div>

                  </div>

                  {/* Empty Side */}

                  <div className="hidden lg:block lg:w-[45%]" />

                  {/* Mobile Arrow */}

                  {index !== steps.length - 1 && (
                    <div className="lg:hidden">
                      <ArrowDown
                        size={32}
                        className="text-cyan-400"
                      />
                    </div>
                  )}

                </motion.div>
              );

            })}

          </div>

        </div>

      </div>

    </section>
  );
}