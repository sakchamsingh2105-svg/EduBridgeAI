import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { motion } from "framer-motion";

import {
  getUniversityComparison,
} from "../services/universityComparisonService";

/* ============================================================
   HELPERS
============================================================ */

function getUniversityName(university) {
  if (!university) {
    return "Unknown University";
  }

  if (typeof university === "string") {
    return university;
  }

  if (typeof university === "object") {
    return (
      university.name ||
      university.universityName ||
      university.title ||
      "Unknown University"
    );
  }

  return "Unknown University";
}

function getUniversityObject(university) {
  if (university && typeof university === "object") {
    return university;
  }

  return {};
}

function getWinnerName(winner) {
  if (!winner) {
    return "";
  }

  if (typeof winner === "string") {
    return winner;
  }

  if (typeof winner === "object") {
    return (
      winner.name ||
      winner.universityName ||
      winner.title ||
      ""
    );
  }

  return "";
}

function getList(data, universityName) {
  if (!data || typeof data !== "object") {
    return [];
  }

  const value = data[universityName];

  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (value) {
    return [value];
  }

  return [];
}

function safeDisplay(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Not available";
  }

  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "object") {
    return (
      value.name ||
      value.value ||
      value.description ||
      JSON.stringify(value)
    );
  }

  return String(value);
}

/* ============================================================
   MAIN COMPONENT
============================================================ */

export default function UniversityComparisonDetails() {
  const { id } = useParams();

  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* ==========================================================
     LOAD REPORT
  ========================================================== */

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (!mounted) return;

        if (!user) {
          setError(
            "You must be logged in to view this comparison."
          );
          setLoading(false);
          return;
        }

        if (!id) {
          setError("Invalid comparison ID.");
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError("");

          const data =
            await getUniversityComparison(
              user.uid,
              id
            );

          console.log(
            "University comparison document:",
            data
          );

          if (!mounted) return;

          if (!data) {
            setError(
              "University comparison not found."
            );
            setComparison(null);
          } else {
            setComparison(data);
          }
        } catch (err) {
          console.error(
            "Error loading university comparison:",
            err
          );

          if (mounted) {
            setError(
              "Failed to load this university comparison."
            );
          }
        } finally {
          if (mounted) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [id]);

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center px-6">
        <div className="text-center">

          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-3xl bg-blue-500/20 blur-xl" />

            <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-2xl">
              <span className="text-3xl animate-pulse">
                🏛️
              </span>
            </div>
          </div>

          <h1 className="mt-7 text-2xl font-black text-slate-900 dark:text-white">
            Loading comparison
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Retrieving your saved AI report...
          </p>

          <div className="mt-6 w-56 h-1.5 mx-auto rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 animate-pulse" />
          </div>

        </div>
      </div>
    );
  }

  /* ==========================================================
     ERROR
  ========================================================== */

  if (error || !comparison) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#020617] flex items-center justify-center px-6">

        <div className="max-w-lg w-full bg-white dark:bg-[#0f172a] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-10 text-center">

          <div className="w-20 h-20 mx-auto rounded-3xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-4xl">
            ⚠️
          </div>

          <h1 className="mt-6 text-2xl font-black text-slate-900 dark:text-white">
            {error || "Comparison Not Found"}
          </h1>

          <p className="mt-3 text-slate-500 dark:text-slate-400">
            We couldn't load this university comparison.
          </p>

          <Link
            to="/university-comparison-history"
            className="inline-flex mt-7 items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 font-bold transition"
          >
            ← Back to History
          </Link>

        </div>

      </div>
    );
  }

  /* ==========================================================
     NORMALIZE DATA
  ========================================================== */

  const university1Name =
    getUniversityName(comparison.university1);

  const university2Name =
    getUniversityName(comparison.university2);

  const university1 =
    getUniversityObject(comparison.university1);

  const university2 =
    getUniversityObject(comparison.university2);

  const comparisonData =
    comparison.comparison || {};

  const fitScore =
    comparison.fitScore || {};

  const pros =
    comparison.pros || {};

  const cons =
    comparison.cons || {};

  const bestFor =
    comparison.bestFor || {};

  const score1 =
    Number(
      fitScore[university1Name]
    ) ||
    Number(university1.overallScore) ||
    0;

  const score2 =
    Number(
      fitScore[university2Name]
    ) ||
    Number(university2.overallScore) ||
    0;

  const winner =
    getWinnerName(comparison.winner) ||
    (score1 >= score2
      ? university1Name
      : university2Name);

  /* ==========================================================
     METRICS
  ========================================================== */

  const metrics = [
    {
      label: "Acceptance Rate",
      field: "acceptanceRate",
      icon: "🎯",
    },
    {
      label: "SAT Range",
      field: "satRange",
      icon: "📊",
    },
    {
      label: "Tuition",
      field: "tuition",
      icon: "💰",
    },
    {
      label: "Computer Science",
      field: "computerScience",
      icon: "💻",
    },
    {
      label: "Research",
      field: "research",
      icon: "🔬",
    },
    {
      label: "Entrepreneurship",
      field: "entrepreneurship",
      icon: "🚀",
    },
    {
      label: "Campus Culture",
      field: "campusCulture",
      icon: "🏫",
    },
  ];

  function getMetric(field, universityName) {
    return safeDisplay(
      comparisonData?.[field]?.[universityName]
    );
  }

  const pros1 =
    getList(pros, university1Name);

  const pros2 =
    getList(pros, university2Name);

  const cons1 =
    getList(cons, university1Name);

  const cons2 =
    getList(cons, university2Name);

  /* ==========================================================
     UI
  ========================================================== */

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-white transition-colors">

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 pb-16">

        {/* ====================================================
            BACK
        ==================================================== */}

        <Link
          to="/university-comparison-history"
          className="inline-flex items-center gap-2 mb-7 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline"
        >
          ← Comparison History
        </Link>

        {/* ====================================================
            COMPACT HERO
        ==================================================== */}

        <motion.section
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="overflow-hidden rounded-3xl shadow-2xl"
        >

          <div className="relative bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-700 p-7 sm:p-9">

            {/* decorative elements */}

            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -left-20 -bottom-24 w-64 h-64 rounded-full bg-purple-300/10 blur-3xl" />

            <div className="relative">

              <div className="flex items-center justify-between gap-4">

                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                    AI University Comparison
                  </p>

                  <h1 className="mt-2 text-2xl sm:text-3xl font-black text-white">
                    Your Comparison Report
                  </h1>
                </div>

                <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/10 border border-white/20 items-center justify-center text-2xl">
                  🤖
                </div>

              </div>

              {/* =================================================
                  UNIVERSITY NAMES — PROMINENT
              ================================================= */}

              <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">

                <UniversityHeroName
                  name={university1Name}
                  side="left"
                />

                <div className="flex flex-col items-center gap-2">

                  <div className="w-12 h-12 rounded-full bg-white text-blue-700 flex items-center justify-center text-sm font-black shadow-xl">
                    VS
                  </div>

                  <span className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-blue-200">
                    Compared
                  </span>

                </div>

                <UniversityHeroName
                  name={university2Name}
                  side="right"
                />

              </div>

            </div>
          </div>

        </motion.section>

        {/* ====================================================
            WINNER + SCORES
        ==================================================== */}

        <section className="grid lg:grid-cols-3 gap-5 mt-6">

          {/* University 1 */}

          <ScoreCard
            university={university1Name}
            score={score1}
            type="blue"
          />

          {/* Winner */}

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white shadow-xl"
          >

            <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
              AI Recommended
            </p>

            <div className="flex items-center gap-3 mt-4">

              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl">
                🏆
              </div>

              <div className="min-w-0">

                <p className="text-xl font-black break-words">
                  {winner}
                </p>

                <p className="text-sm text-emerald-100 mt-1">
                  Best overall fit
                </p>

              </div>

            </div>

          </motion.div>

          {/* University 2 */}

          <ScoreCard
            university={university2Name}
            score={score2}
            type="purple"
          />

        </section>

        {/* ====================================================
            QUICK UNIVERSITY INFO
        ==================================================== */}

        {(university1.location ||
          university2.location ||
          university1.overallScore ||
          university2.overallScore) && (

          <section className="grid md:grid-cols-2 gap-5 mt-6">

            <UniversityInfoCard
              university={university1Name}
              data={university1}
              type="blue"
            />

            <UniversityInfoCard
              university={university2Name}
              data={university2}
              type="purple"
            />

          </section>
        )}

        {/* ====================================================
            COMPARISON TABLE
        ==================================================== */}

        <motion.section
          initial={{
            opacity: 0,
            y: 15,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.1,
          }}
          className="mt-6 overflow-hidden rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xl"
        >

          <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">

            <div className="flex items-center gap-3">

              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-xl">
                📊
              </div>

              <div>
                <h2 className="text-xl font-black">
                  Side-by-Side Comparison
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Key factors at a glance
                </p>
              </div>

            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[700px]">

              <thead>

                <tr className="bg-slate-50 dark:bg-slate-950/50">

                  <th className="px-5 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-500">
                    Factor
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-black text-blue-600 dark:text-blue-400">
                    {university1Name}
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-black text-purple-600 dark:text-purple-400">
                    {university2Name}
                  </th>

                </tr>

              </thead>

              <tbody>

                {metrics.map((metric, index) => (

                  <tr
                    key={metric.field}
                    className={
                      index % 2 === 0
                        ? "bg-white dark:bg-[#0f172a]"
                        : "bg-slate-50/70 dark:bg-slate-950/30"
                    }
                  >

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <span className="text-lg">
                          {metric.icon}
                        </span>

                        <span className="font-bold text-sm">
                          {metric.label}
                        </span>

                      </div>

                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {getMetric(
                        metric.field,
                        university1Name
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                      {getMetric(
                        metric.field,
                        university2Name
                      )}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </motion.section>

        {/* ====================================================
            PROS + CONS
        ==================================================== */}

        <section className="grid lg:grid-cols-2 gap-5 mt-6">

          <ProsConsCard
            title="Strengths"
            icon="✅"
            university={university1Name}
            items={pros1}
            type="pros"
            secondaryUniversity={university2Name}
            secondaryItems={pros2}
          />

          <ProsConsCard
            title="Considerations"
            icon="⚠️"
            university={university1Name}
            items={cons1}
            type="cons"
            secondaryUniversity={university2Name}
            secondaryItems={cons2}
          />

        </section>

        {/* ====================================================
            BEST FOR
        ==================================================== */}

        {(bestFor[university1Name] ||
          bestFor[university2Name]) && (

          <section className="mt-6 rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-xl">
                🎯
              </div>

              <div>
                <h2 className="text-xl font-black">
                  Best Fit
                </h2>

                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Who each university may suit
                </p>
              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <BestForCard
                university={university1Name}
                value={bestFor[university1Name]}
                type="blue"
              />

              <BestForCard
                university={university2Name}
                value={bestFor[university2Name]}
                type="purple"
              />

            </div>

          </section>

        )}

        {/* ====================================================
            AI RECOMMENDATION
        ==================================================== */}

        {comparison.recommendation && (

          <motion.section
            initial={{
              opacity: 0,
              y: 15,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mt-6 rounded-3xl overflow-hidden shadow-xl"
          >

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-7 text-white">

              <div className="flex items-start gap-4">

                <div className="w-12 h-12 shrink-0 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl">
                  🤖
                </div>

                <div>

                  <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
                    AI Recommendation
                  </p>

                  <h2 className="mt-2 text-2xl font-black">
                    {winner}
                  </h2>

                </div>

              </div>

              <div className="mt-6 rounded-2xl bg-white/10 border border-white/10 p-5">

                <p className="text-blue-50 leading-7 whitespace-pre-wrap">
                  {safeDisplay(
                    comparison.recommendation
                  )}
                </p>

              </div>

            </div>

          </motion.section>

        )}

        {/* ====================================================
            BOTTOM ACTIONS
        ==================================================== */}

        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">

          <Link
            to="/university-compare"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 font-bold transition shadow-lg"
          >
            🏛️ Compare More
          </Link>

          <Link
            to="/university-comparison-history"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 px-6 py-3.5 font-bold text-slate-700 dark:text-slate-200 hover:border-blue-400 transition"
          >
            📂 View History
          </Link>

        </div>

        <p className="text-center text-xs text-slate-400 dark:text-slate-600 mt-8">
          EduBridgeAI · AI University Research
        </p>

      </main>

    </div>
  );
}

/* ============================================================
   UNIVERSITY HERO NAME
============================================================ */

function UniversityHeroName({
  name,
  side,
}) {
  return (
    <div
      className={
        side === "right"
          ? "text-right min-w-0"
          : "text-left min-w-0"
      }
    >

      <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-blue-200">
        University {side === "left" ? "1" : "2"}
      </p>

      <h2 className="mt-2 text-xl sm:text-3xl font-black text-white leading-tight break-words">
        {name}
      </h2>

    </div>
  );
}

/* ============================================================
   SCORE CARD
============================================================ */

function ScoreCard({
  university,
  score,
  type,
}) {
  const isPurple = type === "purple";

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xl p-6">

      <div className="flex items-center justify-between gap-3">

        <div className="min-w-0">

          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            AI Fit Score
          </p>

          <h3 className="mt-2 text-lg font-black break-words">
            {university}
          </h3>

        </div>

        <div
          className={
            isPurple
              ? "text-2xl font-black text-purple-600 dark:text-purple-400"
              : "text-2xl font-black text-blue-600 dark:text-blue-400"
          }
        >
          {Math.min(score, 100)}
        </div>

      </div>

      <div className="mt-5 h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">

        <motion.div
          initial={{
            width: 0,
          }}
          animate={{
            width: `${Math.min(score, 100)}%`,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
          className={
            isPurple
              ? "h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-600"
              : "h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
          }
        />

      </div>

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Personalized compatibility
      </p>

    </div>
  );
}

/* ============================================================
   UNIVERSITY INFO CARD
============================================================ */

function UniversityInfoCard({
  university,
  data,
  type,
}) {
  const isPurple = type === "purple";

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xl p-6">

      <div className="flex items-center gap-3">

        <div
          className={
            isPurple
              ? "w-11 h-11 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center"
              : "w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center"
          }
        >
          🎓
        </div>

        <h3 className="text-lg font-black">
          {university}
        </h3>

      </div>

      <div className="grid grid-cols-2 gap-3 mt-5">

        {data.location && (
          <MiniInfo
            label="Location"
            value={data.location}
          />
        )}

        {data.overallScore !== undefined && (
          <MiniInfo
            label="Overall Score"
            value={data.overallScore}
          />
        )}

        {data.academicStrength && (
          <MiniInfo
            label="Academics"
            value={data.academicStrength}
          />
        )}

        {data.research && (
          <MiniInfo
            label="Research"
            value={data.research}
          />
        )}

      </div>

    </div>
  );
}

/* ============================================================
   MINI INFO
============================================================ */

function MiniInfo({
  label,
  value,
}) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3">

      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-300 break-words">
        {safeDisplay(value)}
      </p>

    </div>
  );
}

/* ============================================================
   PROS / CONS
============================================================ */

function ProsConsCard({
  title,
  icon,
  university,
  items,
  type,
  secondaryUniversity,
  secondaryItems,
}) {
  const isPros = type === "pros";

  return (
    <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 shadow-xl p-6">

      <div className="flex items-center gap-3 mb-6">

        <div
          className={
            isPros
              ? "w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-xl"
              : "w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-xl"
          }
        >
          {icon}
        </div>

        <h2 className="text-xl font-black">
          {title}
        </h2>

      </div>

      <div className="space-y-5">

        <CompactList
          university={university}
          items={items}
          type={type}
        />

        <CompactList
          university={secondaryUniversity}
          items={secondaryItems}
          type={type}
        />

      </div>

    </section>
  );
}

/* ============================================================
   COMPACT LIST
============================================================ */

function CompactList({
  university,
  items,
  type,
}) {
  const isPros = type === "pros";

  return (
    <div>

      <h3
        className={
          isPros
            ? "text-sm font-black text-blue-600 dark:text-blue-400"
            : "text-sm font-black text-purple-600 dark:text-purple-400"
        }
      >
        {university}
      </h3>

      {items.length > 0 ? (

        <ul className="mt-3 space-y-2">

          {items.slice(0, 4).map(
            (item, index) => (

              <li
                key={index}
                className="flex gap-2 text-sm text-slate-600 dark:text-slate-300"
              >

                <span
                  className={
                    isPros
                      ? "text-emerald-500 font-black"
                      : "text-amber-500 font-black"
                  }
                >
                  {isPros ? "✓" : "•"}
                </span>

                <span>
                  {safeDisplay(item)}
                </span>

              </li>

            )
          )}

        </ul>

      ) : (

        <p className="mt-2 text-sm text-slate-400">
          No information available.
        </p>

      )}

    </div>
  );
}

/* ============================================================
   BEST FOR
============================================================ */

function BestForCard({
  university,
  value,
  type,
}) {
  const isPurple = type === "purple";

  return (
    <div
      className={
        isPurple
          ? "rounded-2xl border border-purple-200 dark:border-purple-800 bg-purple-50/60 dark:bg-purple-900/10 p-5"
          : "rounded-2xl border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-900/10 p-5"
      }
    >

      <h3
        className={
          isPurple
            ? "font-black text-purple-700 dark:text-purple-400"
            : "font-black text-blue-700 dark:text-blue-400"
        }
      >
        {university}
      </h3>

      <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {safeDisplay(value)}
      </p>

    </div>
  );
}