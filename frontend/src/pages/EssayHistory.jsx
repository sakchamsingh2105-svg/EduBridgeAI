import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { auth } from "../firebase";

import {
  getEssayHistory,
  deleteEssay,
} from "../services/essayService";

import { Button } from "@/components/ui/Button";
import Sidebar from "../components/sidebar/Sidebar";

// ============================================================
// SCORE HELPERS
// ============================================================

function getScore(essay) {
  const rawScore = Number(
    essay?.overallScore ?? essay?.score ?? 0
  );

  if (!Number.isFinite(rawScore)) {
    return 0;
  }

  if (rawScore > 10) {
    return Math.min(10, Math.max(0, rawScore / 10));
  }

  return Math.min(10, Math.max(0, rawScore));
}

function formatScore(score) {
  return Number(score).toFixed(1);
}

function getScoreLabel(score) {
  if (score >= 9) return "Exceptional";
  if (score >= 8) return "Excellent";
  if (score >= 7) return "Strong";
  if (score >= 6) return "Developing";

  return "Needs Improvement";
}

function getScoreStyles(score) {
  if (score >= 9) {
    return {
      text: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-900",
      bar: "bg-emerald-500",
      badge:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
    };
  }

  if (score >= 8) {
    return {
      text: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/30",
      border: "border-blue-200 dark:border-blue-900",
      bar: "bg-blue-500",
      badge:
        "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-400",
    };
  }

  if (score >= 7) {
    return {
      text: "text-indigo-600 dark:text-indigo-400",
      bg: "bg-indigo-50 dark:bg-indigo-950/30",
      border: "border-indigo-200 dark:border-indigo-900",
      bar: "bg-indigo-500",
      badge:
        "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400",
    };
  }

  if (score >= 6) {
    return {
      text: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-950/30",
      border: "border-amber-200 dark:border-amber-900",
      bar: "bg-amber-500",
      badge:
        "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
    };
  }

  return {
    text: "text-red-600 dark:text-red-400",
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-900",
    bar: "bg-red-500",
    badge:
      "bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400",
  };
}

// ============================================================
// DATE HELPERS
// ============================================================

function getDateValue(createdAt) {
  if (!createdAt) return null;

  if (
    typeof createdAt === "object" &&
    createdAt.seconds
  ) {
    return new Date(createdAt.seconds * 1000);
  }

  if (
    typeof createdAt === "object" &&
    typeof createdAt.toDate === "function"
  ) {
    return createdAt.toDate();
  }

  const date = new Date(createdAt);

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

function formatDate(createdAt) {
  const date = getDateValue(createdAt);

  if (!date) return "Date unavailable";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatTime(createdAt) {
  const date = getDateValue(createdAt);

  if (!date) return "";

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getRelativeDate(createdAt) {
  const date = getDateValue(createdAt);

  if (!date) return "";

  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) {
    return "Just now";
  }

  if (diff < hour) {
    const minutes = Math.floor(diff / minute);
    return `${minutes}m ago`;
  }

  if (diff < day) {
    const hours = Math.floor(diff / hour);
    return `${hours}h ago`;
  }

  if (diff < 7 * day) {
    const days = Math.floor(diff / day);
    return `${days}d ago`;
  }

  return formatDate(createdAt);
}

// ============================================================
// ESSAY DATA HELPERS
// ============================================================

function getSummary(essay) {
  return (
    essay?.summary ||
    essay?.finalVerdict ||
    essay?.feedback ||
    "Your AI essay analysis is ready to review."
  );
}

function getStrengths(essay) {
  if (Array.isArray(essay?.strengths)) {
    return essay.strengths;
  }

  return [];
}

function getWeaknesses(essay) {
  if (Array.isArray(essay?.weaknesses)) {
    return essay.weaknesses;
  }

  return [];
}

// ============================================================
// SKELETON
// ============================================================

function HistorySkeleton() {
  return (
    <div className="space-y-6">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="animate-pulse">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex gap-4">
                <div className="h-14 w-14 rounded-2xl bg-slate-200 dark:bg-slate-800" />

                <div className="space-y-3">
                  <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>

              <div className="h-20 w-24 rounded-2xl bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="mt-8 space-y-3">
              <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-8/12 rounded bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="mt-8 h-2 rounded-full bg-slate-200 dark:bg-slate-800" />

            <div className="mt-7 flex gap-3">
              <div className="h-11 w-32 rounded-xl bg-slate-200 dark:bg-slate-800" />
              <div className="h-11 w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// SCORE BADGE
// ============================================================

function ScoreBadge({ score }) {
  const styles = getScoreStyles(score);
  const label = getScoreLabel(score);

  return (
    <div
      className={`w-fit min-w-[112px] shrink-0 rounded-2xl border ${styles.border} ${styles.bg} px-5 py-4 text-center`}
    >
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
        Score
      </p>

      <p
        className={`mt-1 whitespace-nowrap text-4xl font-black ${styles.text}`}
      >
        {formatScore(score)}
        <span className="ml-1 text-lg font-bold opacity-70">
          /10
        </span>
      </p>

      <p
        className={`mt-1 whitespace-nowrap text-xs font-bold ${styles.text}`}
      >
        {label}
      </p>
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({ hasSearch, onCreate }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:px-12">
      <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-xl">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 text-4xl dark:bg-blue-950/40">
          {hasSearch ? "🔎" : "📝"}
        </div>

        <h2 className="mt-7 text-3xl font-black text-slate-900 dark:text-white">
          {hasSearch
            ? "No matching reviews"
            : "Your essay journey starts here"}
        </h2>

        <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-400">
          {hasSearch
            ? "We couldn't find an essay review matching your search. Try a different keyword."
            : "Once you analyze an essay with EduBridgeAI, every review will appear here so you can track your progress over time."}
        </p>

        {!hasSearch && (
          <button
            type="button"
            onClick={onCreate}
            className="mt-8 inline-flex items-center justify-center rounded-2xl bg-blue-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl"
          >
            ✨ Analyze Your First Essay
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function EssayHistory() {
  const navigate = useNavigate();

  const [essays, setEssays] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ==========================================================
  // LOAD HISTORY
  // ==========================================================

  useEffect(() => {
    loadEssays();
  }, []);

  async function loadEssays() {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {
      const data = await getEssayHistory(
        auth.currentUser.uid
      );

      setEssays(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (error) {
      console.error(
        "Essay history error:",
        error
      );

      toast.error(
        "Failed to load essay history."
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // DELETE
  // ==========================================================

  function requestDelete(essay) {
    setDeleteTarget(essay);
  }

  function cancelDelete() {
    if (deleting) return;

    setDeleteTarget(null);
  }

  async function confirmDelete() {
    if (
      !deleteTarget ||
      !auth.currentUser
    ) {
      return;
    }

    try {
      setDeleting(true);

      await deleteEssay(
        auth.currentUser.uid,
        deleteTarget.id
      );

      setEssays((prev) =>
        prev.filter(
          (essay) =>
            essay.id !== deleteTarget.id
        )
      );

      toast.success(
        "Essay review deleted."
      );

      setDeleteTarget(null);
    } catch (error) {
      console.error(
        "Delete essay error:",
        error
      );

      toast.error(
        "Unable to delete this review."
      );
    } finally {
      setDeleting(false);
    }
  }

  // ==========================================================
  // FILTER + SORT
  // ==========================================================

  const filteredEssays = useMemo(() => {
    let data = [...essays];

    const query = search
      .trim()
      .toLowerCase();

    if (query) {
      data = data.filter((essay) => {
        const searchableText = [
          essay?.summary,
          essay?.finalVerdict,
          essay?.feedback,
          essay?.essay,
          essay?.admissionsImpact,
          ...(Array.isArray(essay?.strengths)
            ? essay.strengths
            : []),
          ...(Array.isArray(essay?.weaknesses)
            ? essay.weaknesses
            : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    if (sortBy === "score") {
      data.sort(
        (a, b) =>
          getScore(b) - getScore(a)
      );
    }

    if (sortBy === "oldest") {
      data.sort((a, b) => {
        const dateA =
          getDateValue(a.createdAt)?.getTime() ||
          0;

        const dateB =
          getDateValue(b.createdAt)?.getTime() ||
          0;

        return dateA - dateB;
      });
    }

    if (sortBy === "latest") {
      data.sort((a, b) => {
        const dateA =
          getDateValue(a.createdAt)?.getTime() ||
          0;

        const dateB =
          getDateValue(b.createdAt)?.getTime() ||
          0;

        return dateB - dateA;
      });
    }

    return data;
  }, [essays, search, sortBy]);

  // ==========================================================
  // STATISTICS
  // ==========================================================

  const statistics = useMemo(() => {
    if (!essays.length) {
      return {
        total: 0,
        average: 0,
        best: 0,
        latest: 0,
      };
    }

    const scores = essays.map(getScore);

    const total = essays.length;

    const average =
      Math.round(
        (scores.reduce(
          (sum, score) => sum + score,
          0
        ) /
          total) *
          10
      ) / 10;

    const best =
      Math.round(
        Math.max(...scores) * 10
      ) / 10;

    const sorted = [...essays].sort(
      (a, b) => {
        const dateA =
          getDateValue(a.createdAt)?.getTime() ||
          0;

        const dateB =
          getDateValue(b.createdAt)?.getTime() ||
          0;

        return dateB - dateA;
      }
    );

    const latest = sorted.length
      ? Math.round(
          getScore(sorted[0]) * 10
        ) / 10
      : 0;

    return {
      total,
      average,
      best,
      latest,
    };
  }, [essays]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
        <Sidebar />

        <main className="ml-72 min-h-screen flex-1 px-6 py-10 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 animate-pulse">
              <div className="h-5 w-40 rounded-full bg-slate-200 dark:bg-slate-800" />

              <div className="mt-5 h-12 w-80 rounded-xl bg-slate-200 dark:bg-slate-800" />

              <div className="mt-4 h-5 w-full max-w-2xl rounded bg-slate-200 dark:bg-slate-800" />
            </div>

            <HistorySkeleton />
          </div>
        </main>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">

      <Sidebar />

      <main className="ml-72 min-h-screen flex-1 overflow-x-hidden">

        {/* ======================================================
            HERO
        ====================================================== */}

        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">

          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-purple-600/10" />

          <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-32 top-0 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">

            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-4xl">

                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-600 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400">

                  <span className="h-2 w-2 rounded-full bg-blue-500" />

                  ESSAY INTELLIGENCE

                </div>

                <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">

                  Your Essay

                  <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Intelligence History.
                  </span>

                </h1>

                <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">

                  Review every essay you've analyzed,
                  track your writing progress and revisit
                  the insights that can make your college
                  application stronger.

                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  navigate("/essay-reviewer")
                }
                className="inline-flex h-13 shrink-0 items-center justify-center rounded-2xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-2xl"
              >
                ✨ Analyze New Essay
              </button>

            </div>

          </div>

        </section>

        {/* ======================================================
            MAIN CONTENT
        ====================================================== */}

        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">

          {/* ====================================================
              STATISTICS
          ==================================================== */}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                icon: "📝",
                label: "Total Reviews",
                value: statistics.total,
                description: "Essays analyzed",
              },
              {
                icon: "📊",
                label: "Average Score",
                value: `${formatScore(
                  statistics.average
                )}/10`,
                description: "Across all reviews",
              },
              {
                icon: "🏆",
                label: "Best Score",
                value: `${formatScore(
                  statistics.best
                )}/10`,
                description: "Your strongest review",
              },
              {
                icon: "✨",
                label: "Latest Score",
                value: `${formatScore(
                  statistics.latest
                )}/10`,
                description: "Most recent analysis",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >

                {/* FIXED SCORE POSITION:
                    icon + score stay aligned on the same row,
                    with controlled spacing rather than the score
                    appearing detached from the card content. */}

                <div className="flex items-center gap-4">

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-xl dark:bg-slate-800">
                    {stat.icon}
                  </div>

                  <span className="ml-auto whitespace-nowrap text-2xl font-black leading-none text-slate-900 dark:text-white sm:text-3xl">
                    {stat.value}
                  </span>

                </div>

                <p className="mt-5 font-bold text-slate-900 dark:text-white">
                  {stat.label}
                </p>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {stat.description}
                </p>

              </div>
            ))}

          </div>

          {/* ====================================================
              TOOLBAR
          ==================================================== */}

          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative flex-1">

                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                  🔎
                </span>

                <input
                  type="text"
                  placeholder="Search your essay reviews..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                  className="h-13 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-12 text-sm font-medium outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() =>
                      setSearch("")
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700 dark:hover:text-white"
                  >
                    ✕
                  </button>
                )}

              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

                <div className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {filteredEssays.length}{" "}
                  {filteredEssays.length === 1
                    ? "review"
                    : "reviews"}
                </div>

                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value)
                  }
                  className="h-13 rounded-2xl border border-slate-200 bg-slate-50 px-5 text-sm font-bold outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="latest">
                    Latest first
                  </option>

                  <option value="score">
                    Highest score
                  </option>

                  <option value="oldest">
                    Oldest first
                  </option>
                </select>

              </div>

            </div>

          </div>

          {/* ====================================================
              CONTENT
          ==================================================== */}

          <div className="mt-8">

            {filteredEssays.length === 0 ? (
              <EmptyState
                hasSearch={Boolean(search.trim())}
                onCreate={() =>
                  navigate("/essay-reviewer")
                }
              />
            ) : (
              <div className="space-y-6">

                {filteredEssays.map(
                  (essay, index) => {

                    const score = getScore(essay);

                    const styles =
                      getScoreStyles(score);

                    const strengths =
                      getStrengths(essay);

                    const weaknesses =
                      getWeaknesses(essay);

                    return (
                      <article
                        key={essay.id}
                        className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-2xl hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-900 dark:hover:shadow-black/20"
                      >

                        <div
                          className={`absolute left-0 top-0 h-full w-1 ${styles.bar}`}
                        />

                        <div className="p-6 sm:p-8">

                          {/* HEADER */}

                          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">

                            <div className="flex min-w-0 flex-1 gap-4">

                              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-2xl text-white shadow-lg shadow-blue-600/20">
                                📝
                              </div>

                              <div className="min-w-0">

                                <div className="flex flex-wrap items-center gap-3">

                                  <h2 className="text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
                                    Essay Review
                                    #{essays.length - index}
                                  </h2>

                                  <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold ${styles.badge}`}
                                  >
                                    {getScoreLabel(
                                      score
                                    )}
                                  </span>

                                </div>

                                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500 dark:text-slate-400">

                                  <span>
                                    {formatDate(
                                      essay.createdAt
                                    )}
                                  </span>

                                  <span className="text-slate-300 dark:text-slate-700">
                                    •
                                  </span>

                                  <span>
                                    {formatTime(
                                      essay.createdAt
                                    )}
                                  </span>

                                  <span className="text-slate-300 dark:text-slate-700">
                                    •
                                  </span>

                                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {getRelativeDate(
                                      essay.createdAt
                                    )}
                                  </span>

                                </div>

                              </div>

                            </div>

                            {/* FIXED:
                                Score stays visually attached to the
                                review header instead of being pushed
                                all the way to the edge. */}

                            <div className="flex shrink-0 justify-start lg:ml-4 lg:justify-end">
                              <ScoreBadge score={score} />
                            </div>

                          </div>

                          {/* SCORE BAR */}

                          <div className="mt-7">

                            <div className="mb-2 flex items-center justify-between text-xs font-bold">

                              <span className="text-slate-500 dark:text-slate-400">
                                Essay performance
                              </span>

                              <span
                                className={
                                  styles.text
                                }
                              >
                                {formatScore(score)}/10
                              </span>

                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                              <div
                                className={`h-full rounded-full ${styles.bar} transition-all duration-700`}
                                style={{
                                  width: `${score * 10}%`,
                                }}
                              />

                            </div>

                          </div>

                          {/* SUMMARY */}

                          <div className="mt-7 rounded-2xl bg-slate-50 p-6 dark:bg-slate-800/70">

                            <div className="flex items-center gap-3">

                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg shadow-sm dark:bg-slate-700">
                                💡
                              </div>

                              <div>

                                <h3 className="font-bold text-slate-900 dark:text-white">
                                  Executive Summary
                                </h3>

                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  AI-generated overview
                                </p>

                              </div>

                            </div>

                            <p className="mt-4 line-clamp-3 leading-7 text-slate-600 dark:text-slate-300">
                              {getSummary(
                                essay
                              )}
                            </p>

                          </div>

                          {/* INSIGHTS */}

                          {(strengths.length > 0 ||
                            weaknesses.length >
                              0) && (
                            <div className="mt-6 grid gap-4 md:grid-cols-2">

                              {strengths.length >
                                0 && (
                                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">

                                  <div className="flex items-center gap-2">

                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/50">
                                      💪
                                    </span>

                                    <h3 className="font-bold text-emerald-700 dark:text-emerald-400">
                                      Key Strength
                                    </h3>

                                  </div>

                                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                                    {
                                      strengths[0]
                                    }
                                  </p>

                                </div>
                              )}

                              {weaknesses.length >
                                0 && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 dark:border-amber-900 dark:bg-amber-950/20">

                                  <div className="flex items-center gap-2">

                                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 dark:bg-amber-950/50">
                                      🎯
                                    </span>

                                    <h3 className="font-bold text-amber-700 dark:text-amber-400">
                                      Focus Area
                                    </h3>

                                  </div>

                                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                                    {
                                      weaknesses[0]
                                    }
                                  </p>

                                </div>
                              )}

                            </div>
                          )}

                          {/* ACTIONS */}

                          <div className="mt-7 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">

                            <div className="text-xs font-medium text-slate-400">
                              Review ID:{" "}
                              {essay.id
                                ?.slice(0, 8) ||
                                "N/A"}
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">

                              <button
                                type="button"
                                onClick={() =>
                                  requestDelete(
                                    essay
                                  )
                                }
                                className="rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                              >
                                🗑 Delete
                              </button>

                              <Button
                                onClick={() =>
                                  navigate(
                                    `/essay/${essay.id}`
                                  )
                                }
                                className="rounded-xl px-6 py-3 font-bold shadow-lg"
                              >
                                View Full Report →
                              </Button>

                            </div>

                          </div>

                        </div>

                      </article>
                    );
                  }
                )}

              </div>
            )}

          </div>

          {/* ====================================================
              BOTTOM CTA
          ==================================================== */}

          {essays.length > 0 && (
            <div className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-8 text-white shadow-2xl sm:p-10">

              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

              <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

              <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                <div className="max-w-3xl">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                    🚀
                  </div>

                  <h2 className="mt-5 text-2xl font-black sm:text-3xl">
                    Keep building your strongest
                    application story.
                  </h2>

                  <p className="mt-3 leading-7 text-slate-300">
                    Your essay improves through
                    iteration. Write, review, revise,
                    and measure your progress with
                    EduBridgeAI.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      "/essay-reviewer"
                    )
                  }
                  className="shrink-0 rounded-2xl bg-white px-7 py-4 font-bold text-slate-900 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-slate-100"
                >
                  ✨ Review Another Essay
                </button>

              </div>

            </div>
          )}

        </div>

      </main>

      {/* ======================================================
          DELETE MODAL
      ====================================================== */}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-6 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !deleting
            ) {
              cancelDelete();
            }
          }}
        >

          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">

            <div className="p-7">

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl dark:bg-red-950/40">
                🗑️
              </div>

              <h2 className="mt-6 text-2xl font-black text-slate-900 dark:text-white">
                Delete this review?
              </h2>

              <p className="mt-3 leading-7 text-slate-600 dark:text-slate-400">
                This essay review will be permanently
                removed from your history. This action
                cannot be undone.
              </p>

              <div className="mt-6 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Essay Review
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(
                        deleteTarget.createdAt
                      )}
                    </p>

                  </div>

                  <p
                    className={`text-2xl font-black ${
                      getScoreStyles(
                        getScore(deleteTarget)
                      ).text
                    }`}
                  >
                    {formatScore(
                      getScore(deleteTarget)
                    )}
                    <span className="ml-1 text-sm font-bold opacity-70">
                      /10
                    </span>
                  </p>

                </div>

              </div>

            </div>

            <div className="flex gap-3 border-t border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">

              <button
                type="button"
                onClick={cancelDelete}
                disabled={deleting}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 rounded-xl bg-red-600 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {deleting
                  ? "Deleting..."
                  : "Delete Review"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
