import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { ArrowTopRightOnSquareIcon, BookmarkIcon, TrashIcon } from "@heroicons/react/24/outline";

import Sidebar from "../components/sidebar/Sidebar";
import {
  getSavedScholarships,
  deleteScholarship,
} from "../services/scholarshipService";

function getMatchNumber(match) {
  const value = Number(match);
  if (Number.isFinite(value)) return Math.max(0, Math.min(100, Math.round(value)));

  const parsed = Number(String(match || "").replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(parsed)) return 0;

  return Math.max(0, Math.min(100, Math.round(parsed)));
}

function getDeadlineStatus(deadline) {
  if (!deadline || String(deadline).toLowerCase() === "not specified") {
    return "Deadline unavailable";
  }

  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return deadline;

  const days = Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  if (days < 0) return "Deadline passed";
  if (days === 0) return "Due today";
  if (days === 1) return "1 day left";
  if (days <= 30) return `${days} days left`;

  return deadline;
}

export default function SavedScholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadScholarships() {
    try {
      setLoading(true);
      const data = await getSavedScholarships();
      setScholarships(data);
    } catch (error) {
      console.error("Failed to load saved scholarships:", error);
      toast.error("Failed to load saved scholarships.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadScholarships();
  }, []);

  async function handleDelete(id, name) {
    const confirmed = window.confirm(
      `Remove ${name || "this scholarship"} from your saved scholarships?`
    );

    if (!confirmed) return;

    try {
      await deleteScholarship(id);
      setScholarships((previous) => previous.filter((item) => item.id !== id));
      toast.success("Scholarship removed from saved scholarships.");
    } catch (error) {
      console.error("Remove scholarship error:", error);
      toast.error(error?.message || "Failed to remove scholarship.");
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <Sidebar />

      <main className="flex-1 ml-72 min-w-0 px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 p-8 text-white shadow-2xl lg:p-10"
          >
            <div className="flex items-start gap-5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 border border-white/15">
                <BookmarkIcon className="h-7 w-7" />
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-200">
                  Funding shortlist
                </p>
                <h1 className="mt-2 text-4xl font-black tracking-tight lg:text-5xl">
                  Saved Scholarships
                </h1>
                <p className="mt-3 max-w-3xl text-blue-100 leading-7">
                  Keep the scholarship opportunities you want to pursue in one place.
                </p>
              </div>
            </div>

            <div className="mt-8 inline-flex items-center rounded-full bg-white/10 px-4 py-2 text-sm font-bold border border-white/10">
              💰 {scholarships.length} saved {scholarships.length === 1 ? "opportunity" : "opportunities"}
            </div>
          </motion.section>

          {loading ? (
            <div className="mt-8 rounded-3xl bg-white dark:bg-slate-900 p-10 text-center shadow-xl border border-slate-200 dark:border-slate-800">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400" />
              <p className="mt-5 font-semibold text-slate-600 dark:text-slate-300">
                Loading your saved scholarships...
              </p>
            </div>
          ) : scholarships.length === 0 ? (
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 rounded-3xl bg-white dark:bg-slate-900 p-10 text-center shadow-xl border border-slate-200 dark:border-slate-800"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                <BookmarkIcon className="h-10 w-10" />
              </div>
              <h2 className="mt-6 text-2xl font-black text-slate-900 dark:text-white">
                No Saved Scholarships Yet
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400 leading-7">
                Save scholarship opportunities from Scholarship Finder or College Recommendation and they will appear here.
              </p>
            </motion.section>
          ) : (
            <div className="mt-8 space-y-5">
              {scholarships.map((scholarship, index) => {
                const match = getMatchNumber(scholarship.match);

                return (
                  <motion.article
                    key={scholarship.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.05, 0.3) }}
                    className="rounded-[1.75rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl"
                  >
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0">
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-100 dark:bg-green-900/30 text-xl">
                            💰
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-black uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">
                              Saved scholarship
                            </p>
                            <h2 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                              {scholarship.name || "Scholarship opportunity"}
                            </h2>
                            <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                              {scholarship.organization || "Scholarship provider"}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-3 py-2 text-sm font-black text-blue-700 dark:text-blue-300">
                          {match}% match
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(scholarship.id, scholarship.name)}
                          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                        >
                          <TrashIcon className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Award</p>
                        <p className="mt-2 font-black text-slate-900 dark:text-white">
                          {scholarship.amount || scholarship.awardAmount || "Not specified"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Deadline</p>
                        <p className="mt-2 font-black text-slate-900 dark:text-white">
                          {scholarship.deadline || "Not specified"}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-500">
                          {getDeadlineStatus(scholarship.deadline)}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Priority</p>
                        <p className="mt-2 font-black text-slate-900 dark:text-white">
                          {scholarship.priority || "Recommended"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Difficulty</p>
                        <p className="mt-2 font-black text-slate-900 dark:text-white">
                          {scholarship.difficulty || "Competitive"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-5 lg:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                        <h3 className="font-black text-slate-900 dark:text-white">Eligibility</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                          {scholarship.eligibility || "Eligibility information is not available."}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/20 p-5">
                        <h3 className="font-black text-slate-900 dark:text-white">Why it matches</h3>
                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                          {scholarship.reason || scholarship.whyItMatches || "Saved for further review."}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      {(scholarship.link || scholarship.officialWebsite) ? (
                        <a
                          href={scholarship.link || scholarship.officialWebsite}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                        >
                          Official Information
                          <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                        </a>
                      ) : (
                        <span className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-3 text-sm font-bold text-slate-500">
                          Official link unavailable
                        </span>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
