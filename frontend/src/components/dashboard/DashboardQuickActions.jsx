import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const actions = [
  {
    icon: "📝",
    title: "Review Essay",
    description:
      "Upload another Common App essay and receive AI-powered feedback.",
    link: "/essay-reviewer",
    gradient: "from-blue-600 via-indigo-600 to-violet-700",
  },
  {
    icon: "📄",
    title: "Analyze Resume",
    description:
      "Improve ATS compatibility with instant AI suggestions.",
    link: "/resume",
    gradient: "from-green-500 via-emerald-600 to-teal-700",
  },
  {
    icon: "🎓",
    title: "Find Colleges",
    description:
      "Discover universities perfectly matched to your profile.",
    link: "/college-recommendation",
    gradient: "from-purple-600 via-fuchsia-600 to-pink-700",
  },
  {
    icon: "💰",
    title: "Scholarships",
    description:
      "Explore scholarships you're most likely to win.",
    link: "/scholarships",
    gradient: "from-orange-500 via-rose-500 to-pink-600",
  },
];

export default function DashboardQuickActions() {
  return (
    <section className="mb-16">
      {/* =====================================================
          SECTION HEADER
      ====================================================== */}

      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
            ⚡ Quick Actions
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Instantly access your most frequently used admission tools.
          </p>
        </div>

        <span className="self-start lg:self-auto rounded-full bg-slate-100 dark:bg-slate-800 px-5 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
          Productivity Hub
        </span>
      </div>

      {/* =====================================================
          ACTION CARDS
      ====================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{
              opacity: 0,
              y: 20,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
              amount: 0.2,
            }}
            transition={{
              duration: 0.45,
              delay: index * 0.08,
            }}
            whileHover={{
              y: -6,
            }}
            className="h-full"
          >
            <Link
              to={action.link}
              className="group block h-full"
            >
              <div
                className={`
                  relative
                  h-full
                  min-h-[340px]
                  overflow-hidden
                  rounded-[28px]
                  bg-gradient-to-br
                  ${action.gradient}
                  p-7
                  text-white
                  shadow-xl
                  transition-all
                  duration-300
                  hover:shadow-2xl
                `}
              >
                {/* =================================================
                    DECORATIVE BACKGROUND
                ================================================== */}

                <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-white/10 blur-3xl" />

                <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-white/5 blur-2xl" />

                {/* =================================================
                    CONTENT
                ================================================== */}

                <div className="relative flex h-full flex-col">
                  {/* Top Row */}

                  <div className="flex items-start justify-between">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-5xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                      {action.icon}
                    </div>

                    <div className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-md">
                      AI
                    </div>
                  </div>

                  {/* Title */}

                  <h3 className="mt-7 text-2xl font-bold leading-tight">
                    {action.title}
                  </h3>

                  {/* Description */}

                  <p className="mt-4 min-h-[84px] text-[15px] leading-7 text-white/85">
                    {action.description}
                  </p>

                  {/* Bottom Action */}

                  <div className="mt-auto pt-8 flex items-center justify-between">
                    <span className="font-semibold tracking-wide">
                      Launch Tool
                    </span>

                    <div
                      className="
                        flex
                        h-11
                        w-11
                        items-center
                        justify-center
                        rounded-full
                        bg-white/20
                        text-lg
                        backdrop-blur-md
                        transition-all
                        duration-300
                        group-hover:translate-x-1
                        group-hover:scale-110
                        group-hover:bg-white/30
                      "
                    >
                      →
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}