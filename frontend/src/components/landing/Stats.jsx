import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import CountUp from "react-countup";

import {
  Users,
  GraduationCap,
  Brain,
  Sparkles,
} from "lucide-react";

import API_BASE_URL from "../../config";

// ============================================================
// DEFAULT FALLBACK STATS
// ============================================================
//
// These are only temporary fallback values in case the backend
// is unavailable. They are intentionally NOT fabricated large
// marketing numbers.
//
// Once /public-stats is available, the live Firebase values are
// used automatically.
// ============================================================

const DEFAULT_STATS = {
  students: 0,
  universities: 27,
  aiAnalyses: 0,
};

// ============================================================
// STATS COMPONENT
// ============================================================

export default function Stats() {
  const [stats, setStats] =
    useState(DEFAULT_STATS);

  const [loading, setLoading] =
    useState(true);

  // ==========================================================
  // LOAD REAL PLATFORM STATISTICS
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function loadStats() {
      try {
        setLoading(true);

        const response =
          await fetch(
            `${API_BASE_URL}/public-stats`
          );

        if (!response.ok) {
          throw new Error(
            `Stats request failed with status ${response.status}`
          );
        }

        const data =
          await response.json();

        if (
          !data ||
          data.success !== true
        ) {
          throw new Error(
            "Invalid platform statistics response."
          );
        }

        if (!mounted) {
          return;
        }

        setStats({
          students:
            Number(
              data.students
            ) || 0,

          universities:
            Number(
              data.universities
            ) || 27,

          aiAnalyses:
            Number(
              data.aiAnalyses
            ) || 0,
        });

      } catch (error) {
        console.error(
          "❌ Failed to load public platform statistics:",
          error
        );

        // Keep safe fallback values.
        if (mounted) {
          setStats(
            DEFAULT_STATS
          );
        }

      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================================
  // STAT DEFINITIONS
  // ==========================================================

  const statCards = [
    {
      icon: Users,
      value:
        stats.students,
      suffix:
        "+",
      title:
        "Students Reached",
      color:
        "from-cyan-500 to-blue-600",
    },

    {
      icon: GraduationCap,
      value:
        stats.universities,
      suffix:
        "",
      title:
        "Verified Universities",
      color:
        "from-violet-500 to-indigo-600",
    },

    {
      icon: Brain,
      value:
        stats.aiAnalyses,
      suffix:
        "+",
      title:
        "AI Analyses",
      color:
        "from-blue-500 to-cyan-500",
    },

    {
      icon: Sparkles,
      value:
        null,
      suffix:
        "",
      title:
        "Personalized Guidance",
      color:
        "from-emerald-500 to-cyan-500",
    },
  ];

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <section className="bg-slate-950 py-28">

      <div className="mx-auto max-w-7xl px-8">

        {/* =====================================================
            SECTION HEADER
        ===================================================== */}

        <motion.div
          initial={{
            opacity: 0,
            y: 30,
          }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.6,
          }}
          viewport={{
            once: true,
          }}
          className="text-center"
        >

          <h2 className="text-5xl font-black text-white">
            Built for Students Worldwide
          </h2>

          <p className="mt-6 text-xl text-slate-400">
            EduBridgeAI helps students navigate
            university admissions using AI-powered
            guidance and personalized tools.
          </p>

        </motion.div>

        {/* =====================================================
            STAT CARDS
        ===================================================== */}

        <div className="mt-20 grid gap-8 md:grid-cols-2 lg:grid-cols-4">

          {statCards.map(
            (
              stat,
              index
            ) => {

              const Icon =
                stat.icon;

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
                    delay:
                      index * 0.1,
                  }}
                  viewport={{
                    once: true,
                  }}
                  whileHover={{
                    y: -8,
                    scale: 1.02,
                  }}
                  className="
                    rounded-3xl
                    border
                    border-white/10
                    bg-white/5
                    p-8
                    backdrop-blur-xl
                  "
                >

                  {/* ICON */}

                  <div
                    className={`
                      mb-6
                      flex
                      h-16
                      w-16
                      items-center
                      justify-center
                      rounded-2xl
                      bg-gradient-to-r
                      ${stat.color}
                    `}
                  >

                    <Icon
                      className="text-white"
                      size={30}
                    />

                  </div>

                  {/* VALUE */}

                  <h3 className="text-5xl font-black text-white">

                    {stat.value !== null ? (

                      <>
                        <CountUp
                          end={
                            loading
                              ? 0
                              : stat.value
                          }
                          duration={3}
                        />

                        {stat.suffix}
                      </>

                    ) : (

                      <span className="text-4xl">
                        AI-Powered
                      </span>

                    )}

                  </h3>

                  {/* TITLE */}

                  <p className="mt-4 text-slate-400">
                    {stat.title}
                  </p>

                </motion.div>
              );

            }
          )}

        </div>

      </div>

    </section>
  );
}