import { motion } from "framer-motion";
import CountUp from "react-countup";

const cards = [
  {
    title: "Admission Readiness",
    value: 92,
    suffix: "%",
    gradient: "from-blue-500 to-cyan-500",
    icon: "🎯",
  },
  {
    title: "Essay Quality",
    value: 18,
    suffix: "%",
    prefix: "+",
    gradient: "from-violet-500 to-purple-600",
    icon: "📝",
  },
  {
    title: "Resume Strength",
    value: 42,
    suffix: "%",
    prefix: "+",
    gradient: "from-emerald-500 to-green-600",
    icon: "📄",
  },
  {
    title: "Applications Submitted",
    value: 6,
    suffix: "",
    gradient: "from-orange-500 to-red-500",
    icon: "🎓",
  },
];

export default function AnalyticsSummary() {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

      {cards.map((card, index) => (

        <motion.div
          key={card.title}
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.45,
            delay: index * 0.08,
          }}
          viewport={{
            once: true,
          }}
          whileHover={{
            y: -6,
            scale: 1.02,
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

            p-7

            shadow-lg
            hover:shadow-2xl

            transition-all
            duration-300
          "
        >

          <div
            className={`
              absolute
              right-0
              top-0
              h-28
              w-28
              rounded-full
              bg-gradient-to-br
              ${card.gradient}
              opacity-10
              blur-2xl
            `}
          />

          <div className="relative">

            <div
              className={`
                mb-5
                flex
                h-14
                w-14
                items-center
                justify-center

                rounded-2xl

                bg-gradient-to-br
                ${card.gradient}

                text-2xl
                text-white

                shadow-lg
              `}
            >
              {card.icon}
            </div>

            <p className="text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {card.title}
            </p>

            <h2 className="mt-4 text-5xl font-black text-slate-900 dark:text-white">

              {card.prefix}

              <CountUp
                end={card.value}
                duration={2}
              />

              {card.suffix}

            </h2>

          </div>

        </motion.div>

      ))}

    </div>
  );
}