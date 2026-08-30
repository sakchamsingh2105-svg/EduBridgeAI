import { useEffect, useMemo, useState } from "react";

import { auth, db } from "../firebase";

import { getActionPlans } from "../services/actionPlanService";

import {
  deleteDoc,
  doc,
} from "firebase/firestore";

import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";

// SAME SIDEBAR AS SAVED UNIVERSITIES
import Sidebar from "../components/sidebar/Sidebar";

// ============================================================
// ACTION PLAN HISTORY LOADER
// ============================================================

function ActionPlanHistoryLoader() {
  const [messageIndex, setMessageIndex] =
    useState(0);

  const messages = [
    "Loading your saved admission strategies...",
    "Retrieving your personalized roadmaps...",
    "Organizing your admission plans...",
    "Analyzing your saved strategies...",
    "Preparing your strategy library...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(
        (previous) =>
          (previous + 1) %
          messages.length
      );
    }, 2400);

    return () =>
      clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-[650px] items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">

        <div className="relative overflow-hidden rounded-[2rem] border border-blue-200 bg-white p-10 shadow-2xl dark:border-blue-900 dark:bg-slate-900">

          {/* BACKGROUND GLOW */}

          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

          {/* SECONDARY GLOW */}

          <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-3xl" />

          {/* MAIN CONTENT */}

          <div className="relative flex flex-col items-center text-center">

            {/* ANIMATED ROADMAP ORBIT */}

            <div className="relative flex h-36 w-36 items-center justify-center">

              {/* OUTER RING */}

              <div
                className="
                  absolute
                  inset-0
                  rounded-full
                  border-4
                  border-transparent
                  border-t-blue-600
                  border-r-indigo-500
                  animate-spin
                "
                style={{
                  animationDuration: "1.7s",
                }}
              />

              {/* MIDDLE RING */}

              <div
                className="
                  absolute
                  inset-3
                  rounded-full
                  border-4
                  border-transparent
                  border-b-purple-600
                  border-l-blue-400
                  animate-spin
                "
                style={{
                  animationDirection:
                    "reverse",
                  animationDuration: "2.3s",
                }}
              />

              {/* INNER RING */}

              <div
                className="
                  absolute
                  inset-7
                  rounded-full
                  border-2
                  border-blue-200
                  dark:border-blue-900
                  animate-pulse
                "
              />

              {/* CENTER */}

              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-blue-600/30">

                <span className="text-4xl animate-pulse">
                  🗺️
                </span>

              </div>

              {/* ORBIT DOT 1 */}

              <span
                className="
                  absolute
                  -top-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-blue-500
                  shadow-lg
                  shadow-blue-500/50
                  animate-pulse
                "
              />

              {/* ORBIT DOT 2 */}

              <span
                className="
                  absolute
                  top-1/2
                  -right-1
                  h-3
                  w-3
                  -translate-y-1/2
                  rounded-full
                  bg-indigo-500
                  shadow-lg
                  shadow-indigo-500/50
                  animate-pulse
                "
                style={{
                  animationDelay:
                    "0.4s",
                }}
              />

              {/* ORBIT DOT 3 */}

              <span
                className="
                  absolute
                  -bottom-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-purple-500
                  shadow-lg
                  shadow-purple-500/50
                  animate-pulse
                "
                style={{
                  animationDelay:
                    "0.8s",
                }}
              />

            </div>

            {/* LABEL */}

            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 dark:border-blue-900 dark:bg-blue-950/40">

              <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />

              <span className="text-xs font-black uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
                Admission Strategy Library
              </span>

            </div>

            {/* TITLE */}

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">

              Loading Your

              <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Strategy Library
              </span>

            </h2>

            {/* DESCRIPTION */}

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">

              EduBridgeAI is retrieving your saved admission
              roadmaps and preparing your personalized
              strategy library.

            </p>

            {/* CURRENT STATUS */}

            <div className="mt-8 min-h-[32px]">

              <p
                key={messageIndex}
                className="text-sm font-bold text-slate-700 animate-pulse dark:text-slate-300"
              >
                {messages[messageIndex]}
              </p>

            </div>

            {/* PROGRESS DOTS */}

            <div className="mt-7 flex items-center gap-2">

              {[0, 1, 2, 3, 4].map(
                (dot) => (
                  <span
                    key={dot}
                    className="h-2 w-2 animate-pulse rounded-full bg-blue-500"
                    style={{
                      animationDelay: `${dot * 0.2}s`,
                    }}
                  />
                )
              )}

            </div>

            {/* LOADING INFORMATION */}

            <div className="mt-8 rounded-2xl bg-slate-50 px-5 py-3 dark:bg-slate-800">

              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                ✨ Your saved strategies are being organized
                so you can quickly revisit your admission
                roadmap.

              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

// ============================================================
// HELPERS
// ============================================================

function getTimestamp(date) {
  if (!date) return 0;

  if (
    typeof date === "object" &&
    date.seconds
  ) {
    return (
      date.seconds * 1000
    );
  }

  if (date?.toDate) {
    return date
      .toDate()
      .getTime();
  }

  const parsed =
    new Date(date).getTime();

  return Number.isNaN(parsed)
    ? 0
    : parsed;
}

function formatDate(date) {
  const timestamp =
    getTimestamp(date);

  if (!timestamp) {
    return "Date unavailable";
  }

  return new Date(
    timestamp
  ).toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );
}

function formatDateTime(date) {
  const timestamp =
    getTimestamp(date);

  if (!timestamp) {
    return "Date unavailable";
  }

  return new Date(
    timestamp
  ).toLocaleString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }
  );
}

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function StatCard({
  icon,
  label,
  value,
  description,
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {label}
          </p>

          <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
            {value}
          </p>

          {description && (
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              {description}
            </p>
          )}

        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl transition-transform duration-300 group-hover:scale-110 dark:bg-blue-950/40">
          {icon}
        </div>

      </div>

    </div>
  );
}

function SectionCard({
  icon,
  title,
  subtitle,
  children,
  variant = "default",
}) {
  const variants = {
    default:
      "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",

    green:
      "border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-950/20",

    red:
      "border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20",

    blue:
      "border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20",

    amber:
      "border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20",
  };

  return (
    <section
      className={`rounded-3xl border p-6 shadow-sm transition-all duration-300 hover:shadow-md sm:p-7 ${
        variants[variant] ||
        variants.default
      }`}
    >

      <div className="flex items-start gap-4">

        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white text-xl shadow-sm dark:bg-slate-800">
          {icon}
        </div>

        <div>

          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}

        </div>

      </div>

      <div className="mt-6">
        {children}
      </div>

    </section>
  );
}

function BulletList({
  items,
  variant = "blue",
}) {
  const list = Array.isArray(
    items
  )
    ? items
    : [];

  if (list.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No information available.
      </p>
    );
  }

  const dotClass =
    variant === "green"
      ? "bg-green-500"
      : variant === "red"
        ? "bg-red-500"
        : "bg-blue-500";

  return (
    <div className="space-y-3">

      {list.map(
        (item, index) => (
          <div
            key={index}
            className="flex items-start gap-3 rounded-xl bg-white/80 p-4 dark:bg-slate-900/60"
          >

            <span
              className={`mt-2 h-2 w-2 flex-shrink-0 rounded-full ${dotClass}`}
            />

            <p className="leading-7 text-slate-700 dark:text-slate-300">
              {item}
            </p>

          </div>
        )
      )}

    </div>
  );
}

function RoadmapStep({
  step,
  index,
  total,
}) {
  return (
    <div className="relative">

      {index < total - 1 && (
        <div className="absolute left-6 top-14 h-[calc(100%-10px)] w-px bg-gradient-to-b from-blue-500 to-indigo-200 dark:from-blue-500 dark:to-slate-700" />
      )}

      <div className="relative flex gap-5">

        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-black text-white shadow-lg shadow-blue-500/20">
          {String(
            index + 1
          ).padStart(
            2,
            "0"
          )}
        </div>

        <div className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

            <h4 className="text-lg font-bold text-slate-900 dark:text-white">
              {step?.title ||
                `Roadmap Step ${
                  index + 1
                }`}
            </h4>

            <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
              Step{" "}
              {index + 1}
            </span>

          </div>

          <p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">
            {step?.description ||
              "No description available for this step."}
          </p>

        </div>

      </div>

    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ActionPlanHistory() {
  const [plans, setPlans] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [sortBy, setSortBy] =
    useState("latest");

  const [
    expandedPlan,
    setExpandedPlan,
  ] = useState(null);

  const [
    deletingPlanId,
    setDeletingPlanId,
  ] = useState(null);

  // ============================================================
  // LOAD PLANS
  // ============================================================

  useEffect(() => {
    loadPlans();
  }, []);

  async function loadPlans() {
    try {
      setLoading(true);
      setError("");

      if (!auth.currentUser) {
        setPlans([]);
        return;
      }

      const data =
        await getActionPlans(
          auth.currentUser.uid
        );

      setPlans(
        data || []
      );

    } catch (err) {
      console.error(
        "Failed to load action plans:",
        err
      );

      setError(
        "We couldn't load your saved admission plans."
      );

      toast.error(
        "Failed to load action plan history."
      );

    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // DELETE PLAN
  // ============================================================

  async function handleDeletePlan(
    plan
  ) {
    const user =
      auth.currentUser;

    if (!user) {
      toast.error(
        "Please log in first."
      );

      return;
    }

    const planId =
      plan?.id;

    if (!planId) {
      toast.error(
        "This admission plan could not be identified."
      );

      return;
    }

    const confirmed =
      window.confirm(
        "Delete this saved admission plan? This action cannot be undone."
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingPlanId(
        planId
      );

      await deleteDoc(
        doc(
          db,
          "users",
          user.uid,
          "actionPlans",
          planId
        )
      );

      setPlans(
        (previous) =>
          previous.filter(
            (item) =>
              item.id !== planId
          )
      );

      setExpandedPlan(
        (previous) =>
          previous === planId
            ? null
            : previous
      );

      toast.success(
        "Admission plan deleted successfully."
      );

    } catch (err) {
      console.error(
        "Failed to delete action plan:",
        err
      );

      toast.error(
        "Failed to delete admission plan."
      );

    } finally {
      setDeletingPlanId(
        null
      );
    }
  }

  // ============================================================
  // FILTER + SORT
  // ============================================================

  const filteredPlans =
    useMemo(() => {
      let data = [
        ...plans,
      ];

      if (search.trim()) {
        const query =
          search.toLowerCase();

        data =
          data.filter(
            (plan) => {
              const searchableText =
                [
                  plan.finalAdvice,

                  ...(Array.isArray(
                    plan.strengths
                  )
                    ? plan.strengths
                    : []),

                  ...(Array.isArray(
                    plan.improvements
                  )
                    ? plan.improvements
                    : []),

                  ...(Array.isArray(
                    plan.roadmap
                  )
                    ? plan.roadmap.flatMap(
                        (
                          step
                        ) => [
                          step?.title ||
                            "",
                          step?.description ||
                            "",
                        ]
                      )
                    : []),
                ]
                  .join(
                    " "
                  )
                  .toLowerCase();

              return searchableText.includes(
                query
              );
            }
          );
      }

      data.sort(
        (
          a,
          b
        ) => {
          const dateA =
            getTimestamp(
              a.createdAt
            );

          const dateB =
            getTimestamp(
              b.createdAt
            );

          if (
            sortBy ===
            "oldest"
          ) {
            return (
              dateA - dateB
            );
          }

          return (
            dateB - dateA
          );
        }
      );

      return data;
    }, [
      plans,
      search,
      sortBy,
    ]);

  // ============================================================
  // STATS
  // ============================================================

  const totalPlans =
    plans.length;

  const totalRoadmapSteps =
    plans.reduce(
      (
        total,
        plan
      ) =>
        total +
        (Array.isArray(
          plan.roadmap
        )
          ? plan.roadmap.length
          : 0),
      0
    );

  const totalStrengths =
    plans.reduce(
      (
        total,
        plan
      ) =>
        total +
        (Array.isArray(
          plan.strengths
        )
          ? plan.strengths.length
          : 0),
      0
    );

  const totalImprovements =
    plans.reduce(
      (
        total,
        plan
      ) =>
        total +
        (Array.isArray(
          plan.improvements
        )
          ? plan.improvements
              .length
          : 0),
      0
    );

  // ============================================================
  // FEATURE-SPECIFIC LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-100 transition-colors dark:bg-slate-950">

        <Sidebar />

        <div className="ml-72 flex-1">

          <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

            <ActionPlanHistoryLoader />

          </div>

        </div>

      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">

      {/* ======================================================
          SAME SIDEBAR AS SAVED UNIVERSITIES
      ====================================================== */}

      <Sidebar />

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="ml-72 flex-1 p-10">

        {/* ======================================================
            HERO
        ====================================================== */}

        <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">

          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />

          <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-32 top-10 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative px-8 py-14 lg:px-10">

            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div className="max-w-4xl">

                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-600 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />

                  ADMISSION STRATEGY

                </div>

                <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">

                  Your Admission

                  <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Strategy Library.
                  </span>

                </h1>

                <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">

                  Every personalized AI roadmap you've
                  saved, organized in one place. Track
                  your priorities, revisit your strategy,
                  and keep moving toward your university goals.

                </p>

              </div>

              <div className="hidden lg:block">

                <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 text-6xl shadow-2xl shadow-blue-500/20">

                  🗺️

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ======================================================
            MAIN
        ====================================================== */}

        <main className="mt-10">

          {/* ====================================================
              STATS
          ==================================================== */}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            <StatCard
              icon="🗺️"
              label="Saved Plans"
              value={
                totalPlans
              }
              description="AI admission roadmaps"
            />

            <StatCard
              icon="🚀"
              label="Roadmap Steps"
              value={
                totalRoadmapSteps
              }
              description="Strategic actions generated"
            />

            <StatCard
              icon="💪"
              label="Strengths"
              value={
                totalStrengths
              }
              description="Areas identified as strengths"
            />

            <StatCard
              icon="📈"
              label="Growth Areas"
              value={
                totalImprovements
              }
              description="Opportunities to improve"
            />

          </div>

          {/* ====================================================
              ERROR
          ==================================================== */}

          {error && (
            <div className="mt-8 rounded-3xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950/20">

              <div className="flex items-start gap-4">

                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-red-100 text-xl dark:bg-red-950/50">
                  ⚠️
                </div>

                <div className="flex-1">

                  <h3 className="font-bold text-red-800 dark:text-red-300">
                    Something went wrong
                  </h3>

                  <p className="mt-1 text-sm text-red-700 dark:text-red-400">
                    {error}
                  </p>

                  <button
                    onClick={
                      loadPlans
                    }
                    className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
                  >
                    Try Again
                  </button>

                </div>

              </div>

            </div>
          )}

          {/* ====================================================
              CONTROLS
          ==================================================== */}

          {!error &&
            plans.length >
              0 && (
              <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                  <div>

                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Your saved strategies
                    </h2>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Search and organize your previous admission plans.
                    </p>

                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">

                    <div className="relative">

                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        🔍
                      </span>

                      <input
                        type="text"
                        value={
                          search
                        }
                        onChange={(
                          e
                        ) =>
                          setSearch(
                            e.target
                              .value
                          )
                        }
                        placeholder="Search your plans..."
                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white sm:w-72"
                      />

                    </div>

                    <select
                      value={
                        sortBy
                      }
                      onChange={(
                        e
                      ) =>
                        setSortBy(
                          e.target
                            .value
                        )
                      }
                      className="h-12 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >

                      <option value="latest">
                        Newest first
                      </option>

                      <option value="oldest">
                        Oldest first
                      </option>

                    </select>

                  </div>

                </div>

                {search && (
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">

                    <p className="text-sm text-slate-500 dark:text-slate-400">

                      Showing{" "}

                      <span className="font-bold text-slate-900 dark:text-white">
                        {
                          filteredPlans.length
                        }
                      </span>{" "}

                      of{" "}

                      <span className="font-bold text-slate-900 dark:text-white">
                        {
                          plans.length
                        }
                      </span>{" "}

                      plans

                    </p>

                    <button
                      onClick={() =>
                        setSearch(
                          ""
                        )
                      }
                      className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                      Clear search
                    </button>

                  </div>
                )}

              </div>
            )}

          {/* ====================================================
              EMPTY STATE
          ==================================================== */}

          {!error &&
            plans.length ===
              0 && (
              <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">

                <div className="relative px-6 py-20 text-center sm:px-12">

                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5" />

                  <div className="relative">

                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-50 text-5xl dark:bg-blue-950/40">
                      🗺️
                    </div>

                    <h2 className="mt-7 text-3xl font-black text-slate-900 dark:text-white">
                      Your strategy library is empty
                    </h2>

                    <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-slate-500 dark:text-slate-400">

                      Generate your first personalized AI
                      admission roadmap and we'll keep it here
                      so you can revisit your strategy anytime.

                    </p>

                  </div>

                </div>

              </div>
            )}

          {/* ====================================================
              NO SEARCH RESULTS
          ==================================================== */}

          {!error &&
            plans.length >
              0 &&
            filteredPlans.length ===
              0 && (
              <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-16 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">

                <div className="text-6xl">
                  🔎
                </div>

                <h2 className="mt-5 text-2xl font-black">
                  No matching plans
                </h2>

                <p className="mt-3 text-slate-500 dark:text-slate-400">
                  Try searching for another keyword.
                </p>

                <button
                  onClick={() =>
                    setSearch(
                      ""
                    )
                  }
                  className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Clear Search
                </button>

              </div>
            )}

          {/* ====================================================
              PLAN LIST
          ==================================================== */}

          <div className="mt-8 space-y-8">

            {filteredPlans.map(
              (
                plan,
                index
              ) => {

                const planId =
                  plan.id ||
                  `plan-${index}`;

                const isExpanded =
                  expandedPlan ===
                  planId;

                const isDeleting =
                  deletingPlanId ===
                  planId;

                const roadmap =
                  Array.isArray(
                    plan.roadmap
                  )
                    ? plan.roadmap
                    : [];

                const strengths =
                  Array.isArray(
                    plan.strengths
                  )
                    ? plan.strengths
                    : [];

                const improvements =
                  Array.isArray(
                    plan.improvements
                  )
                    ? plan.improvements
                    : [];

                return (
                  <article
                    key={planId}
                    className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
                  >

                    {/* PLAN HEADER */}

                    <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-7 text-white sm:p-8">

                      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

                      <div className="relative">

                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                          <div className="flex items-start gap-5">

                            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl shadow-lg backdrop-blur">
                              🗺️
                            </div>

                            <div>

                              <div className="flex flex-wrap items-center gap-3">

                                <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-200">
                                  Strategy #
                                  {index +
                                    1}
                                </span>

                                <span className="text-sm text-slate-400">
                                  {formatDate(
                                    plan.createdAt
                                  )}
                                </span>

                              </div>

                              <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                                AI Admission Roadmap
                              </h2>

                              <p className="mt-2 text-sm text-blue-100">

                                Generated{" "}

                                {formatDateTime(
                                  plan.createdAt
                                )}

                              </p>

                            </div>

                          </div>

                          <div className="flex flex-col gap-3 sm:flex-row">

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedPlan(
                                  isExpanded
                                    ? null
                                    : planId
                                )
                              }
                              className="flex items-center justify-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/20"
                            >

                              {isExpanded
                                ? "Hide Details"
                                : "View Full Plan"}

                              <span
                                className={`transition-transform duration-300 ${
                                  isExpanded
                                    ? "rotate-180"
                                    : ""
                                }`}
                              >
                                ↓
                              </span>

                            </button>

                            {/* DELETE BUTTON */}

                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePlan(
                                  plan
                                )
                              }
                              disabled={
                                isDeleting
                              }
                              className="flex items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-3 text-sm font-bold text-red-100 backdrop-blur transition hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                            >

                              {isDeleting ? (
                                <>
                                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-100/40 border-t-red-100" />
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  🗑️ Delete Plan
                                </>
                              )}

                            </button>

                          </div>

                        </div>

                        {/* QUICK STATS */}

                        <div className="mt-7 grid gap-3 sm:grid-cols-3">

                          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">

                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                              Strengths
                            </p>

                            <p className="mt-1 text-2xl font-black">
                              {
                                strengths.length
                              }
                            </p>

                          </div>

                          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">

                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                              Growth Areas
                            </p>

                            <p className="mt-1 text-2xl font-black">
                              {
                                improvements.length
                              }
                            </p>

                          </div>

                          <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">

                            <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                              Roadmap
                            </p>

                            <p className="mt-1 text-2xl font-black">
                              {
                                roadmap.length
                              }{" "}
                              steps
                            </p>

                          </div>

                        </div>

                      </div>

                    </div>

                    {/* PLAN PREVIEW */}

                    <div className="p-6 sm:p-8">

                      <div className="grid gap-6 lg:grid-cols-2">

                        <SectionCard
                          icon="💪"
                          title="Current Strengths"
                          subtitle="What your profile is already doing well."
                          variant="green"
                        >

                          <BulletList
                            items={
                              strengths
                            }
                            variant="green"
                          />

                        </SectionCard>

                        <SectionCard
                          icon="📈"
                          title="Growth Opportunities"
                          subtitle="Where your profile can become stronger."
                          variant="red"
                        >

                          <BulletList
                            items={
                              improvements
                            }
                            variant="red"
                          />

                        </SectionCard>

                      </div>

                      {/* EXPANDED DETAILS */}

                      {isExpanded && (
                        <div className="mt-8 space-y-8">

                          {/* ROADMAP */}

                          <SectionCard
                            icon="🗺️"
                            title="Your Personalized Roadmap"
                            subtitle="The strategic sequence generated specifically for your admission journey."
                            variant="blue"
                          >

                            {roadmap.length >
                            0 ? (

                              <div className="space-y-6">

                                {roadmap.map(
                                  (
                                    step,
                                    stepIndex
                                  ) => (

                                    <RoadmapStep
                                      key={
                                        stepIndex
                                      }
                                      step={
                                        step
                                      }
                                      index={
                                        stepIndex
                                      }
                                      total={
                                        roadmap.length
                                      }
                                    />

                                  )
                                )}

                              </div>

                            ) : (

                              <p className="text-slate-500 dark:text-slate-400">
                                No roadmap steps available.
                              </p>

                            )}

                          </SectionCard>

                          {/* FINAL ADVICE */}

                          <SectionCard
                            icon="🎓"
                            title="Final Advice"
                            subtitle="The most important strategic takeaway from this plan."
                            variant="amber"
                          >

                            <div className="rounded-2xl bg-white/80 p-5 dark:bg-slate-900/60">

                              <p className="leading-8 text-slate-700 dark:text-slate-300">

                                {plan.finalAdvice ||
                                  "No final advice was provided for this plan."}

                              </p>

                            </div>

                          </SectionCard>

                          {/* STRATEGY SUMMARY */}

                          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-7 text-white shadow-xl sm:p-8">

                            <div className="flex items-start gap-5">

                              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                                🧠
                              </div>

                              <div>

                                <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">
                                  EduBridgeAI Strategy
                                </p>

                                <h3 className="mt-2 text-2xl font-black">
                                  Progress comes from execution.
                                </h3>

                                <p className="mt-4 max-w-3xl leading-8 text-slate-300">

                                  Your roadmap is most valuable
                                  when you turn each recommendation
                                  into a concrete action. Revisit
                                  this strategy as your academics,
                                  activities and application profile
                                  evolve.

                                </p>

                              </div>

                            </div>

                          </div>

                        </div>
                      )}

                      {/* ACTION BAR */}

                      <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-sm text-slate-500 dark:text-slate-400">

                          Saved on{" "}

                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {formatDate(
                              plan.createdAt
                            )}
                          </span>

                        </p>

                        <div className="flex flex-wrap gap-3">

                          <Button
                            onClick={() =>
                              setExpandedPlan(
                                isExpanded
                                  ? null
                                  : planId
                              )
                            }
                            className="rounded-xl"
                          >

                            {isExpanded
                              ? "Collapse Plan"
                              : "View Full Plan"}

                          </Button>

                          {/* DELETE BUTTON IN ACTION BAR */}

                          <button
                            type="button"
                            onClick={() =>
                              handleDeletePlan(
                                plan
                              )
                            }
                            disabled={
                              isDeleting
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40"
                          >

                            {isDeleting ? (
                              <>
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-red-400/40 border-t-red-500" />
                                Deleting...
                              </>
                            ) : (
                              <>
                                🗑️ Delete
                              </>
                            )}

                          </button>

                        </div>

                      </div>

                    </div>

                  </article>
                );
              }
            )}

          </div>

          {/* ====================================================
              BOTTOM CTA
          ==================================================== */}

          {!error &&
            plans.length >
              0 && (
              <div className="mt-10 overflow-hidden rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-8 dark:border-blue-900 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-purple-950/30 sm:p-10">

                <div className="flex flex-col items-center text-center">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-lg">
                    🚀
                  </div>

                  <h3 className="mt-5 text-2xl font-black text-slate-900 dark:text-white">
                    Your strategy is only the beginning.
                  </h3>

                  <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">

                    Keep improving your academic profile,
                    extracurriculars, essays and application
                    strategy. Your admission journey gets
                    stronger with every deliberate action.

                  </p>

                </div>

              </div>
            )}

        </main>

      </div>

    </div>
  );
}