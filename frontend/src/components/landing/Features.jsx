import { motion } from "framer-motion";
import {
  FileText,
  GraduationCap,
  Search,
  Brain,
  BookOpen,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: FileText,
    title: "AI Essay Reviewer",
    description:
      "Receive detailed feedback on structure, grammar, storytelling and admissions impact.",
  },
  {
    icon: GraduationCap,
    title: "College Recommendations",
    description:
      "Find universities that match your profile, goals and budget using AI.",
  },
  {
    icon: Search,
    title: "Scholarship Finder",
    description:
      "Discover scholarships personalized to your academics and financial background.",
  },
  {
    icon: Brain,
    title: "Interview Coach",
    description:
      "Practice realistic admission interviews with instant AI feedback.",
  },
  {
    icon: BookOpen,
    title: "Resume Analyzer",
    description:
      "Optimize your activities and achievements for top university applications.",
  },
  {
    icon: Sparkles,
    title: "AI Mentor",
    description:
      "Your personal admissions assistant available 24/7 for every application question.",
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="bg-slate-950 py-32 scroll-mt-24"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-5xl font-black text-white">
            Everything You Need
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-xl leading-8 text-slate-400">
            One intelligent platform for every stage of your university
            application journey.
          </p>
        </motion.div>

        <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                }}
                viewport={{ once: true }}
                whileHover={{
                  y: -8,
                }}
                className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition-all hover:border-cyan-500/40 hover:shadow-[0_0_35px_rgba(6,182,212,.18)]"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10">
                  <Icon
                    size={28}
                    className="text-cyan-400"
                  />
                </div>

                <h3 className="text-2xl font-bold text-white">
                  {feature.title}
                </h3>

                <p className="mt-4 leading-8 text-slate-400">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}