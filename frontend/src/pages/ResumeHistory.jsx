import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import { auth, db } from "../firebase";

import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { onAuthStateChanged } from "firebase/auth";

import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/Button";
import Sidebar from "../components/sidebar/Sidebar";

export default function ResumeHistory() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");

  // ============================================================
  // AUTH + FETCH
  // ============================================================

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchResumes(user);
      } else {
        setResumes([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  async function fetchResumes(user) {
    try {
      setLoading(true);

      const q = query(
        collection(db, "users", user.uid, "resumes"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      setResumes(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load resume history.");
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // DELETE RESUME
  // ============================================================

  async function deleteResume(resumeId) {
    const user = auth.currentUser;

    if (!user) {
      toast.error("Please login first.");
      return;
    }

    if (!window.confirm("Delete this resume analysis?")) {
      return;
    }

    try {
      setDeletingId(resumeId);

      await deleteDoc(
        doc(db, "users", user.uid, "resumes", resumeId)
      );

      setResumes((prev) =>
        prev.filter((resume) => resume.id !== resumeId)
      );

      toast.success("Resume analysis deleted.");
    } catch (error) {
      console.error(error);
      toast.error("Delete failed.");
    } finally {
      setDeletingId(null);
    }
  }

  // ============================================================
  // FORMAT DATE
  // ============================================================

  function formatDate(timestamp) {
    if (!timestamp) return "Date unavailable";

    try {
      if (timestamp.toDate) {
        return timestamp.toDate().toLocaleString();
      }

      return new Date(timestamp).toLocaleString();
    } catch {
      return "Date unavailable";
    }
  }

  // ============================================================
  // SCORE COLORS
  // ============================================================

  function getScoreColor(score) {
    const value = Number(score) || 0;

    if (value >= 80) {
      return "text-emerald-600 dark:text-emerald-400";
    }

    if (value >= 60) {
      return "text-amber-600 dark:text-amber-400";
    }

    return "text-red-600 dark:text-red-400";
  }

  function getScoreBackground(score) {
    const value = Number(score) || 0;

    if (value >= 80) {
      return "from-emerald-500 to-teal-600";
    }

    if (value >= 60) {
      return "from-amber-500 to-orange-600";
    }

    return "from-red-500 to-rose-600";
  }

  // ============================================================
  // FILTER + SORT
  // ============================================================

  const filteredResumes = useMemo(() => {
    let list = [...resumes];

    if (search.trim()) {
      const keyword = search.toLowerCase();

      list = list.filter((resume) => {
        const searchableText = [
          resume.fileName,
          resume.summary,
          resume.verdict,
          ...(resume.technicalSkills || []),
          ...(resume.softSkills || []),
          ...(resume.missingSkills || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(keyword);
      });
    }

    switch (sortBy) {
      case "ats":
        list.sort(
          (a, b) =>
            (Number(b.atsScore) || 0) -
            (Number(a.atsScore) || 0)
        );
        break;

      case "score":
        list.sort(
          (a, b) =>
            (Number(b.resumeScore) || 0) -
            (Number(a.resumeScore) || 0)
        );
        break;

      case "oldest":
        list.reverse();
        break;

      default:
        break;
    }

    return list;
  }, [resumes, search, sortBy]);

  // ============================================================
  // ANALYTICS
  // ============================================================

  const analytics = useMemo(() => {
    if (!resumes.length) {
      return {
        total: 0,
        averageATS: 0,
        averageResume: 0,
        bestATS: 0,
      };
    }

    const atsScores = resumes
      .map((resume) => Number(resume.atsScore))
      .filter((score) => !Number.isNaN(score));

    const resumeScores = resumes
      .map((resume) => Number(resume.resumeScore))
      .filter((score) => !Number.isNaN(score));

    const averageATS = atsScores.length
      ? Math.round(
          atsScores.reduce((sum, score) => sum + score, 0) /
            atsScores.length
        )
      : 0;

    const averageResume = resumeScores.length
      ? (
          resumeScores.reduce((sum, score) => sum + score, 0) /
          resumeScores.length
        ).toFixed(1)
      : 0;

    const bestATS = atsScores.length
      ? Math.max(...atsScores)
      : 0;

    return {
      total: resumes.length,
      averageATS,
      averageResume,
      bestATS,
    };
  }, [resumes]);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Sidebar />

        <main className="ml-72 min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="text-center">

              <div className="relative mx-auto h-16 w-16">
                <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800" />

                <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
              </div>

              <h2 className="mt-7 text-2xl font-bold text-slate-900 dark:text-white">
                Loading your resume workspace
              </h2>

              <p className="mt-2 text-slate-500 dark:text-slate-400">
                Preparing your AI resume analytics...
              </p>

            </div>
          </div>
        </main>
      </div>
    );
  }

  // ============================================================
  // MAIN RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ======================================================
          GLOBAL SIDEBAR
      ====================================================== */}

      <Sidebar />

      {/* ======================================================
          MAIN CONTENT
          Same layout alignment as EssayReviewer
      ====================================================== */}

      <main className="ml-72 min-h-screen">

        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">

          {/* ==================================================
              HERO
          ================================================== */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-8 text-white shadow-2xl sm:p-10 lg:p-12"
          >

            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

            <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-3xl">

                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100 backdrop-blur">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

                  AI Resume Intelligence

                </div>

                <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">

                  Resume
                  <span className="text-blue-400">
                    {" "}Workspace
                  </span>

                </h1>

                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                  Every resume analysis, ATS score, improvement,
                  and AI recommendation — organized in one place.
                </p>

              </div>

              <Link to="/resume">
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button className="h-14 rounded-2xl bg-white px-7 font-bold text-slate-950 shadow-xl hover:bg-blue-50">
                    + Analyze New Resume
                  </Button>
                </motion.div>
              </Link>

            </div>

          </motion.div>

          {/* ==================================================
              ANALYTICS
          ================================================== */}

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                label: "Total Analyses",
                value: analytics.total,
                icon: "📄",
                description: "Resume reviews",
                accent: "from-blue-500 to-indigo-600",
              },
              {
                label: "Average ATS",
                value: analytics.averageATS,
                suffix: "/100",
                icon: "🎯",
                description: "ATS compatibility",
                accent: "from-emerald-500 to-teal-600",
              },
              {
                label: "Average Score",
                value: analytics.averageResume,
                suffix: "/10",
                icon: "⭐",
                description: "Resume quality",
                accent: "from-violet-500 to-purple-600",
              },
              {
                label: "Best ATS",
                value: analytics.bestATS,
                suffix: "/100",
                icon: "🏆",
                description: "Personal best",
                accent: "from-orange-500 to-rose-600",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07 }}
                whileHover={{ y: -3 }}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-xl dark:border-slate-800 dark:bg-slate-900"
              >

                <div
                  className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${stat.accent}`}
                />

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                      {stat.label}
                    </p>

                    <div className="mt-3 flex items-baseline gap-1">

                      <span className="text-4xl font-black text-slate-900 dark:text-white">
                        {stat.value}
                      </span>

                      {stat.suffix && (
                        <span className="text-sm font-bold text-slate-400">
                          {stat.suffix}
                        </span>
                      )}

                    </div>

                    <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                      {stat.description}
                    </p>

                  </div>

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl dark:bg-slate-800">
                    {stat.icon}
                  </div>

                </div>

              </motion.div>
            ))}

          </div>

          {/* ==================================================
              TOOLBAR
          ================================================== */}

          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              <div className="relative flex-1">

                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                  🔎
                </span>

                <input
                  type="text"
                  placeholder="Search resumes, skills, keywords, summaries..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />

              </div>

              <div className="flex items-center gap-3">

                <span className="hidden text-sm font-semibold text-slate-500 dark:text-slate-400 sm:block">
                  Sort by
                </span>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-12 min-w-[190px] rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm font-semibold text-slate-900 outline-none focus:ring-2 focus:ring-blue-500/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="latest">Latest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="ats">Highest ATS Score</option>
                  <option value="score">Highest Resume Score</option>
                </select>

              </div>

            </div>

            <div className="mt-4 flex items-center justify-between">

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-bold text-slate-900 dark:text-white">
                  {filteredResumes.length}
                </span>{" "}
                of{" "}
                <span className="font-bold text-slate-900 dark:text-white">
                  {resumes.length}
                </span>{" "}
                analyses
              </p>

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Clear search
                </button>
              )}

            </div>

          </div>

          {/* ==================================================
              EMPTY STATE
          ================================================== */}

          {filteredResumes.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-16"
            >

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-50 text-4xl dark:bg-blue-950/40">
                {search ? "🔎" : "📄"}
              </div>

              <h2 className="mt-7 text-3xl font-black text-slate-900 dark:text-white">
                {search
                  ? "No matching resumes"
                  : "Your resume workspace is empty"}
              </h2>

              <p className="mx-auto mt-3 max-w-lg leading-7 text-slate-500 dark:text-slate-400">
                {search
                  ? "Try searching for a different filename, skill, keyword, or resume insight."
                  : "Upload your first resume and let EduBridgeAI analyze its ATS compatibility, strengths, weaknesses, and improvement opportunities."}
              </p>

              {!search && (
                <Link to="/resume">
                  <button className="mt-8 rounded-2xl bg-blue-600 px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700">
                    Analyze My First Resume →
                  </button>
                </Link>
              )}

            </motion.div>
          )}

          {/* ==================================================
              RESUME LIST
          ================================================== */}

          <div className="mt-8 space-y-6">

            <AnimatePresence mode="popLayout">

              {filteredResumes.map((resume) => {

                const ats = Number(resume.atsScore) || 0;
                const resumeScore =
                  Number(resume.resumeScore) || 0;

                return (
                  <motion.div
                    key={resume.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.25 }}
                    className="group overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-200 hover:shadow-2xl dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-900"
                  >

                    {/* CARD HEADER */}

                    <div className="p-6 sm:p-8">

                      <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">

                        <div className="flex min-w-0 items-start gap-5">

                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl dark:bg-blue-950/50">
                            📄
                          </div>

                          <div className="min-w-0">

                            <div className="flex flex-wrap items-center gap-3">

                              <h2 className="max-w-xl truncate text-xl font-black text-slate-900 dark:text-white sm:text-2xl">
                                {resume.fileName ||
                                  "Untitled Resume"}
                              </h2>

                              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                                ANALYZED
                              </span>

                            </div>

                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                              🕒 {formatDate(resume.createdAt)}
                            </p>

                          </div>

                        </div>

                        <div className="flex flex-wrap gap-3">

                          <Link to={`/resume/${resume.id}`}>
                            <Button className="rounded-xl px-5">
                              View Full Analysis →
                            </Button>
                          </Link>

                          <Button
                            variant="danger"
                            onClick={() =>
                              deleteResume(resume.id)
                            }
                            loading={
                              deletingId === resume.id
                            }
                            className="rounded-xl"
                          >
                            Delete
                          </Button>

                        </div>

                      </div>

                      {/* SCORES */}

                      <div className="mt-8 grid gap-5 md:grid-cols-3">

                        {/* ATS */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">

                          <div className="flex items-start justify-between">

                            <div>

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                ATS Compatibility
                              </p>

                              <p
                                className={`mt-2 text-3xl font-black ${getScoreColor(
                                  ats
                                )}`}
                              >
                                {resume.atsScore ?? "--"}

                                <span className="text-sm text-slate-400">
                                  /100
                                </span>

                              </p>

                            </div>

                            <span className="text-xl">
                              🎯
                            </span>

                          </div>

                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">

                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.min(
                                  ats,
                                  100
                                )}%`,
                              }}
                              transition={{
                                duration: 0.8,
                              }}
                              className={`h-full rounded-full bg-gradient-to-r ${getScoreBackground(
                                ats
                              )}`}
                            />

                          </div>

                        </div>

                        {/* RESUME SCORE */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">

                          <div className="flex items-start justify-between">

                            <div>

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                Resume Quality
                              </p>

                              <p className="mt-2 text-3xl font-black text-blue-600 dark:text-blue-400">
                                {resume.resumeScore ?? "--"}

                                <span className="text-sm text-slate-400">
                                  /10
                                </span>
                              </p>

                            </div>

                            <span className="text-xl">
                              ⭐
                            </span>

                          </div>

                          <div className="mt-4 flex gap-1.5">

                            {Array.from({
                              length: 10,
                            }).map((_, i) => (
                              <div
                                key={i}
                                className={`h-2 flex-1 rounded-full ${
                                  i <
                                  Math.round(
                                    resumeScore
                                  )
                                    ? "bg-blue-500"
                                    : "bg-slate-200 dark:bg-slate-700"
                                }`}
                              />
                            ))}

                          </div>

                        </div>

                        {/* STATUS */}

                        <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/70">

                          <div className="flex items-start justify-between">

                            <div>

                              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                AI Assessment
                              </p>

                              <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">
                                {resume.verdict
                                  ? "Complete"
                                  : "Available"}
                              </p>

                            </div>

                            <span className="text-xl">
                              🤖
                            </span>

                          </div>

                          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                            Full AI review stored securely in
                            your workspace.
                          </p>

                        </div>

                      </div>

                      {/* SUMMARY */}

                      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800/40">

                        <div className="flex items-center gap-3">

                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50">
                            📝
                          </div>

                          <h3 className="font-bold text-slate-900 dark:text-white">
                            AI Summary
                          </h3>

                        </div>

                        <p className="mt-4 line-clamp-3 leading-7 text-slate-600 dark:text-slate-300">
                          {resume.summary ||
                            "No summary is available for this analysis."}
                        </p>

                      </div>

                      {/* QUICK INSIGHTS */}

                      <div className="mt-6 flex flex-wrap gap-2">

                        {(resume.technicalSkills || [])
                          .slice(0, 5)
                          .map((skill, i) => (
                            <span
                              key={`${skill}-${i}`}
                              className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
                            >
                              {skill}
                            </span>
                          ))}

                        {(resume.technicalSkills || [])
                          .length > 5 && (
                          <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500 dark:bg-slate-800">
                            +
                            {resume.technicalSkills.length -
                              5}{" "}
                            more
                          </span>
                        )}

                      </div>

                    </div>

                    {/* CARD FOOTER */}

                    <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-950/30 sm:px-8">

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                        <p className="text-xs text-slate-400 dark:text-slate-500">
                          EduBridgeAI Resume Intelligence
                        </p>

                        <Link
                          to={`/resume/${resume.id}`}
                          className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        >
                          Open detailed report →
                        </Link>

                      </div>

                    </div>

                  </motion.div>
                );
              })}

            </AnimatePresence>

          </div>

          {/* ==================================================
              BOTTOM CTA
          ================================================== */}

          {resumes.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="mt-10 rounded-[2rem] bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-white shadow-2xl sm:p-10"
            >

              <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                <div>

                  <p className="text-sm font-bold uppercase tracking-wider text-blue-200">
                    Keep improving
                  </p>

                  <h2 className="mt-2 text-3xl font-black">
                    Ready to build a stronger resume?
                  </h2>

                  <p className="mt-2 max-w-2xl text-blue-100">
                    Upload your latest version and compare
                    your progress with your previous AI
                    analyses.
                  </p>

                </div>

                <Link to="/resume">
                  <button className="whitespace-nowrap rounded-2xl bg-white px-7 py-4 font-bold text-blue-700 shadow-xl transition hover:bg-blue-50">
                    Analyze New Resume →
                  </button>
                </Link>

              </div>

            </motion.div>
          )}

        </div>

      </main>
    </div>
  );
}
