import { motion } from "framer-motion";
import CountUp from "react-countup";
import {
  Users,
  GraduationCap,
  Brain,
  Trophy,
} from "lucide-react";

const stats = [
  {
    icon: Users,
    value: 50000,
    suffix: "+",
    title: "Students Helped",
    color: "from-cyan-500 to-blue-600",
  },
  {
    icon: GraduationCap,
    value: 500,
    suffix: "+",
    title: "Universities",
    color: "from-violet-500 to-indigo-600",
  },
  {
    icon: Brain,
    value: 1000000,
    suffix: "+",
    title: "AI Reviews",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: Trophy,
    value: 98,
    suffix: "%",
    title: "Success Rate",
    color: "from-emerald-500 to-cyan-500",
  },
];

export default function Stats() {
  return (
    <section className="bg-slate-950 py-28">
      <div className="mx-auto max-w-7xl px-8">

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: .6 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-5xl font-black text-white">
            Trusted by Students Worldwide
          </h2>

          <p className="mt-6 text-xl text-slate-400">
            EduBridgeAI helps students maximize their admission chances using AI.
          </p>
        </motion.div>

        <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-4">

          {stats.map((stat, index) => {

            const Icon = stat.icon;

            return (
              <motion.div
                key={stat.title}
                initial={{
                  opacity: 0,
                  y: 40,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  delay: index * .1,
                }}
                viewport={{ once: true }}
                whileHover={{
                  y: -8,
                  scale: 1.02,
                }}
                className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl"
              >

                <div
                  className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r ${stat.color}`}
                >
                  <Icon
                    className="text-white"
                    size={30}
                  />
                </div>

                <h3 className="text-5xl font-black text-white">

                  <CountUp
                    end={stat.value}
                    duration={3}
                  />

                  {stat.suffix}

                </h3>

                <p className="mt-4 text-slate-400">
                  {stat.title}
                </p>

              </motion.div>
            );

          })}

        </div>

      </div>
    </section>
  );
}