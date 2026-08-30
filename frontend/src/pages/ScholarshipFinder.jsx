import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import Sidebar from "../components/sidebar/Sidebar";
import AILoader from "../components/AILoader";

import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { getProfile } from "../services/profileService";
import { getNotificationSettings } from "../services/notificationSettingsService";
import {
  getScholarshipId,
  getSavedScholarships,
  saveScholarship,
  deleteScholarship,
} from "../services/scholarshipService";

import API_BASE_URL from "../config";

// ============================================================
// CONSTANTS
// ============================================================

const PAGE_SIZE = 5;

const defaultFormData = {
  country: "",
  major: "",
  percentage: "",
  sat: "",
  income: "",
  financialAid: "Yes",
};

// ============================================================
// HELPERS
// ============================================================

function getMatchNumber(match) {
  if (typeof match === "number") {
    return Math.max(
      0,
      Math.min(100, Math.round(match))
    );
  }

  if (!match) return 0;

  const parsed = Number(
    String(match).replace(/[^0-9.]/g, "")
  );

  if (!Number.isFinite(parsed)) return 0;

  return Math.max(
    0,
    Math.min(100, Math.round(parsed))
  );
}

function getMatchLabel(score) {
  if (score >= 90) return "Exceptional match";
  if (score >= 80) return "Excellent match";
  if (score >= 70) return "Strong match";
  if (score >= 60) return "Good match";
  if (score >= 50) return "Moderate match";

  return "Lower match";
}

function getPriorityLevel(priority) {
  const value = String(
    priority || ""
  ).toLowerCase();

  if (
    value.includes("high") ||
    value.includes("excellent") ||
    value.includes("top")
  ) {
    return "high";
  }

  if (
    value.includes("medium") ||
    value.includes("moderate")
  ) {
    return "medium";
  }

  return "standard";
}

function getPriorityClasses(priority) {
  const level =
    getPriorityLevel(priority);

  if (level === "high") {
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  }

  if (level === "medium") {
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }

  return "border-blue-400/20 bg-blue-400/10 text-blue-300";
}

function getDifficultyClasses(difficulty) {
  const value = String(
    difficulty || ""
  ).toLowerCase();

  if (
    value.includes("easy") ||
    value.includes("low")
  ) {
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  }

  if (
    value.includes("hard") ||
    value.includes("high")
  ) {
    return "border-red-400/20 bg-red-400/10 text-red-300";
  }

  return "border-white/10 bg-white/5 text-slate-700 dark:text-slate-300";
}

function getDeadlineDate(deadline) {
  if (!deadline) return null;

  const date = new Date(deadline);

  if (!Number.isNaN(date.getTime())) {
    return date;
  }

  return null;
}

function getDeadlineStatus(deadline) {
  const date =
    getDeadlineDate(deadline);

  if (!date) {
    return {
      type: "unknown",
      label:
        deadline ||
        "Deadline unavailable",
    };
  }

  const now = new Date();

  const difference =
    date.getTime() -
    now.getTime();

  const days = Math.ceil(
    difference /
      (1000 * 60 * 60 * 24)
  );

  if (days < 0) {
    return {
      type: "expired",
      label: "Deadline passed",
    };
  }

  if (days <= 7) {
    return {
      type: "urgent",
      label: `${days} day${
        days === 1 ? "" : "s"
      } left`,
    };
  }

  if (days <= 30) {
    return {
      type: "soon",
      label: `${days} days left`,
    };
  }

  return {
    type: "normal",
    label: `${days} days left`,
  };
}

function getDeadlineClasses(type) {
  if (type === "urgent") {
    return "border-red-400/20 bg-red-400/10 text-red-300";
  }

  if (type === "soon") {
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  }

  if (type === "expired") {
    return "border-slate-500/20 bg-slate-500/10 text-slate-500 dark:text-slate-400";
  }

  return "border-white/10 bg-white/5 text-slate-700 dark:text-slate-300";
}

function formatCurrency(value) {
  if (!value) return "Not specified";

  return String(value);
}

// ============================================================
// INLINE ICONS
// ============================================================

function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "shrink-0",
  };

  const paths = {
    search: (
      <>
        <circle
          cx="11"
          cy="11"
          r="7"
        />
        <path d="m20 20-4-4" />
      </>
    ),

    filter: (
      <>
        <path d="M4 6h16" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
      </>
    ),

    sparkles: (
      <>
        <path d="m12 3-1.4 4.2a2 2 0 0 1-1.3 1.3L5 10l4.3 1.5a2 2 0 0 1 1.3 1.3L12 17l1.4-4.2a2 2 0 0 1 1.3-1.3L19 10l-4.3-1.5a2 2 0 0 1-1.3-1.3Z" />
        <path d="m19 15-.5 1.5L17 17l1.5.5L19 19l.5-1.5L21 17l-1.5-.5Z" />
      </>
    ),

    award: (
      <>
        <circle
          cx="12"
          cy="8"
          r="5"
        />
        <path d="M8.5 12.5 7 21l5-3 5 3-1.5-8.5" />
      </>
    ),

    target: (
      <>
        <circle
          cx="12"
          cy="12"
          r="8"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
        />
        <circle
          cx="12"
          cy="12"
          r="1"
        />
      </>
    ),

    trend: (
      <>
        <path d="m4 16 5-5 4 3 7-8" />
        <path d="M15 6h5v5" />
      </>
    ),

    calendar: (
      <>
        <rect
          x="3"
          y="4"
          width="18"
          height="17"
          rx="3"
        />
        <path d="M16 2v4M8 2v4M3 9h18" />
      </>
    ),

    dollar: (
      <>
        <path d="M12 2v20" />
        <path d="M17 6.5C16 5.5 14.5 5 12.5 5 10 5 8 6.3 8 8.5c0 2.4 2.3 3.1 4.5 3.7 2.3.6 4.5 1.3 4.5 3.8 0 2.2-2 4-4.8 4-2.1 0-4-.7-5.2-2" />
      </>
    ),

    bookmark: (
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4Z" />
    ),

    chevron: (
      <path d="m6 9 6 6 6-6" />
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    check: (
      <path d="m5 12 4 4L19 6" />
    ),

    building: (
      <>
        <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
        <path d="M16 9h3a1 1 0 0 1 1 1v11" />
        <path d="M8 7h4M8 11h4M8 15h4M8 19h4" />
      </>
    ),

    info: (
      <>
        <circle
          cx="12"
          cy="12"
          r="9"
        />
        <path d="M12 11v5" />
        <path d="M12 8h.01" />
      </>
    ),

    external: (
      <>
        <path d="M14 4h6v6" />
        <path d="M10 14 20 4" />
        <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
      </>
    ),

    refresh: (
      <>
        <path d="M20 11a8 8 0 0 0-14.8-4L3 9" />
        <path d="M3 4v5h5" />
        <path d="M4 13a8 8 0 0 0 14.8 4L21 15" />
        <path d="M21 20v-5h-5" />
      </>
    ),
  };

  return (
    <svg {...common}>
      {paths[name]}
    </svg>
  );
}

// ============================================================
// ANIMATION
// ============================================================

const containerVariants = {
  hidden: {},

  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

// ============================================================
// MATCH RING
// ============================================================

function MatchRing({
  score,
  large = false,
}) {
  const safeScore =
    getMatchNumber(score);

  const radius =
    large ? 47 : 43;

  const circumference =
    2 * Math.PI * radius;

  const progress =
    circumference *
    (safeScore / 100);

  return (
    <div
      className={`relative flex items-center justify-center ${
        large
          ? "h-28 w-28"
          : "h-24 w-24"
      }`}
    >
      <svg
        className="-rotate-90"
        width={large ? 116 : 100}
        height={large ? 116 : 100}
        viewBox="0 0 116 116"
      >
        <circle
          cx="58"
          cy="58"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="8"
        />

        <motion.circle
          cx="58"
          cy="58"
          r={radius}
          fill="none"
          stroke="url(#matchGradient)"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{
            strokeDasharray:
              `0 ${circumference}`,
          }}
          animate={{
            strokeDasharray:
              `${progress} ${circumference}`,
          }}
          transition={{
            duration: 1.2,
            ease: "easeOut",
          }}
        />

        <defs>
          <linearGradient
            id="matchGradient"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#22d3ee"
            />
            <stop
              offset="50%"
              stopColor="#3b82f6"
            />
            <stop
              offset="100%"
              stopColor="#a855f7"
            />
          </linearGradient>
        </defs>
      </svg>

      <div className="absolute text-center">
        <div
          className={`font-black tracking-tight text-white ${
            large
              ? "text-2xl"
              : "text-xl"
          }`}
        >
          {safeScore}%
        </div>

        <div className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          Match
        </div>
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  icon,
  label,
  value,
  accent,
}) {
  return (
    <motion.div
      variants={itemVariants}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 backdrop-blur-xl transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.055] dark:hover:bg-white/[0.085]"
    >
      <div
        className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${accent}`}
      />

      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-blue-50 text-blue-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-blue-300">
          <Icon
            name={icon}
            size={20}
          />
        </div>

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            {label}
          </p>

          <p className="mt-1 truncate text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// PROFILE FIELD
// ============================================================

function ProfileField({
  label,
  value,
  icon,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-400/20 hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.035] dark:hover:bg-white/[0.05]">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <Icon
            name={icon}
            size={17}
          />
        </div>

        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
            {label}
          </p>

          <p className="mt-1 truncate text-sm font-bold text-slate-800 dark:text-slate-200">
            {value || "Not available"}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// SCHOLARSHIP CARD
// ============================================================

function ScholarshipCard({
  scholarship,
  index,
  bookmarked,
  onBookmark,
}) {
  const [
    expanded,
    setExpanded,
  ] = useState(index === 0);

  const score =
    getMatchNumber(
      scholarship.match
    );

  const deadline =
    getDeadlineStatus(
      scholarship.deadline
    );

  return (
    <motion.article
      variants={itemVariants}
      layout
      className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white dark:border-white/[0.09] dark:bg-[#0b1328]/90 shadow-[0_20px_70px_rgba(0,0,0,0.22)] backdrop-blur-xl"
    >
      {/* TOP ACCENT */}

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-cyan-400/80 via-blue-500/80 to-purple-500/80 opacity-70" />

      {/* TOP MATCH LABEL */}

      {index === 0 && (
        <div className="absolute right-5 top-5 z-10 hidden items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-amber-300 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
          Top match
        </div>
      )}

      <div className="p-6 lg:p-7">
        {/* HEADER */}

        <div className="flex flex-col gap-7 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex min-w-0 gap-4">
            <motion.div
              whileHover={{
                rotate: -4,
                scale: 1.05,
              }}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-[0_12px_35px_rgba(59,130,246,0.25)]"
            >
              <Icon
                name="award"
                size={27}
                strokeWidth={1.8}
              />
            </motion.div>

            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-400">
                Scholarship opportunity
              </p>

              <h3 className="mt-2 max-w-3xl text-xl font-black leading-tight tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                {scholarship.name ||
                  "Scholarship opportunity"}
              </h3>

              <div className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-500">
                <Icon
                  name="building"
                  size={15}
                />

                <span className="truncate">
                  {scholarship.organization ||
                    "Scholarship provider"}
                </span>
              </div>
            </div>
          </div>

          {/* MATCH */}

          <div className="flex shrink-0 items-center gap-4 xl:pr-12">
            <MatchRing
              score={score}
              large
            />

            <div className="hidden sm:block">
              <span className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                {getMatchLabel(score)}
              </span>

              <p className="mt-2 text-[11px] text-slate-500">
                AI profile compatibility
              </p>
            </div>
          </div>
        </div>

        {/* MOBILE MATCH LABEL */}

        <div className="flex items-center justify-between sm:hidden">
          <span className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
            {getMatchLabel(score)}
          </span>

          <button
            type="button"
            onClick={() =>
              onBookmark(scholarship)
            }
            aria-label={
              bookmarked
                ? "Remove scholarship from saved scholarships"
                : "Save scholarship"
            }
            aria-pressed={bookmarked}
            className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
              bookmarked
                ? "border-blue-400/30 bg-blue-400/10 text-blue-300"
                : "border-white/10 bg-white/[0.04] text-slate-500 hover:text-white"
            }`}
          >
            <Icon
              name="bookmark"
              size={18}
              strokeWidth={
                bookmarked
                  ? 2.5
                  : 1.8
              }
            />
          </button>
        </div>

        {/* QUICK STATS */}

        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025]">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon
                name="dollar"
                size={15}
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Award
              </span>
            </div>

            <p className="mt-2 truncate text-sm font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(
                scholarship.amount
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025]">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon
                name="calendar"
                size={15}
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Deadline
              </span>
            </div>

            <p className="mt-2 truncate text-sm font-bold text-slate-800 dark:text-slate-200">
              {scholarship.deadline ||
                "Not specified"}
            </p>

            {deadline.type !==
              "unknown" && (
              <span
                className={`mt-2 inline-flex rounded-full border px-2 py-1 text-[9px] font-bold ${getDeadlineClasses(
                  deadline.type
                )}`}
              >
                {deadline.label}
              </span>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025]">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon
                name="target"
                size={15}
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Priority
              </span>
            </div>

            <span
              className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getPriorityClasses(
                scholarship.priority
              )}`}
            >
              {scholarship.priority ||
                "Recommended"}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.07] dark:bg-white/[0.025]">
            <div className="flex items-center gap-2 text-slate-500">
              <Icon
                name="trend"
                size={15}
              />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                Difficulty
              </span>
            </div>

            <span
              className={`mt-2 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${getDifficultyClasses(
                scholarship.difficulty
              )}`}
            >
              {scholarship.difficulty ||
                "Competitive"}
            </span>
          </div>
        </div>

        {/* AI REASON */}

        {scholarship.reason && (
          <div className="mt-6 rounded-2xl border border-blue-400/10 bg-gradient-to-br from-blue-500/[0.08] to-violet-500/[0.06] p-5">
            <div className="flex gap-4">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300">
                <Icon
                  name="sparkles"
                  size={18}
                />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-blue-400">
                  Why EduBridgeAI matched this
                </p>

                <p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
                  {scholarship.reason}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* EXPANDABLE INTELLIGENCE */}

        <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[0.07] dark:bg-white/[0.025]">
          <button
            type="button"
            onClick={() =>
              setExpanded(
                (value) => !value
              )
            }
            className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.035]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-500 dark:text-slate-400">
                <Icon
                  name="info"
                  size={16}
                />
              </div>

              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Scholarship intelligence
              </span>
            </div>

            <motion.div
              animate={{
                rotate: expanded
                  ? 180
                  : 0,
              }}
              transition={{
                duration: 0.2,
              }}
              className="text-slate-500"
            >
              <Icon
                name="chevron"
                size={17}
              />
            </motion.div>
          </button>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{
                  height: 0,
                  opacity: 0,
                }}
                animate={{
                  height: "auto",
                  opacity: 1,
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                }}
                transition={{
                  duration: 0.28,
                }}
              >
                <div className="border-t border-slate-200 px-5 py-5 dark:border-white/[0.07]">
                  <div className="grid gap-5 lg:grid-cols-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                        Eligibility
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                        {scholarship.eligibility ||
                          "Eligibility information is not available."}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                        AI application guidance
                      </p>

                      <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                        {scholarship.tips ||
                          "Review the provider's latest requirements before applying."}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-500">
                        Required documents
                      </p>

                      {Array.isArray(
                        scholarship.documents
                      ) &&
                      scholarship.documents
                        .length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {scholarship.documents.map(
                            (
                              document,
                              documentIndex
                            ) => (
                              <span
                                key={`${document}-${documentIndex}`}
                                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400"
                              >
                                {document}
                              </span>
                            )
                          )}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-500">
                          No document list supplied.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ACTION */}

        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.07]">
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Ready to pursue this opportunity?
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Always verify current requirements with the scholarship provider.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onBookmark(scholarship)
              }
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-4 transition-all ${
                bookmarked
                  ? "border-blue-400/30 bg-blue-400/10 text-blue-300"
                  : "border-white/10 bg-white/[0.04] text-slate-500 hover:border-white/20 hover:text-white"
              }`}
              aria-label={
                bookmarked
                  ? "Remove scholarship from saved scholarships"
                  : "Save scholarship"
              }
              aria-pressed={bookmarked}
            >
              <Icon
                name="bookmark"
                size={18}
                strokeWidth={
                  bookmarked
                    ? 2.5
                    : 1.8
                }
              />

              <span className="hidden sm:inline">
                {bookmarked
                  ? "Saved"
                  : "Save"}
              </span>
            </button>

            {scholarship.link ? (
              <a
                href={scholarship.link}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-[0_10px_30px_rgba(79,70,229,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_15px_40px_rgba(79,70,229,0.35)]"
              >
                Apply Now

                <Icon
                  name="external"
                  size={15}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </a>
            ) : (
              <span className="rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-bold text-slate-500">
                Application link unavailable
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

// ============================================================
// SKELETON
// ============================================================

function ScholarshipSkeleton() {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0b1328] p-7"
    >
      <div className="animate-pulse space-y-6">
        <div className="flex gap-4">
          <div className="h-14 w-14 rounded-2xl bg-white/[0.07]" />

          <div className="flex-1 space-y-3">
            <div className="h-3 w-40 rounded bg-white/[0.07]" />

            <div className="h-7 max-w-xl rounded bg-white/[0.07]" />

            <div className="h-3 w-56 rounded bg-white/[0.07]" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="h-24 rounded-2xl bg-white/[0.035]"
              />
            )
          )}
        </div>

        <div className="h-24 rounded-2xl bg-white/[0.04]" />

        <div className="h-12 rounded-2xl bg-white/[0.035]" />
      </div>
    </motion.div>
  );
}

// ============================================================
// SCHOLARSHIP-SPECIFIC AI LOADER
// ============================================================

function ScholarshipLoadingOverlay() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#020617]/90 px-5 backdrop-blur-md">
      <motion.div
        initial={{
          opacity: 0,
          scale: 0.94,
          y: 12,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        transition={{
          duration: 0.35,
        }}
        className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-[#081123] p-8 text-center shadow-[0_30px_100px_rgba(0,0,0,0.55)]"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500" />

        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-white/10 border-t-cyan-400 border-r-violet-500" />

          <div className="absolute inset-3 animate-pulse rounded-full bg-gradient-to-br from-cyan-400/20 to-violet-500/20" />

          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-3xl shadow-[0_15px_40px_rgba(79,70,229,0.4)]">
            🎓
          </div>
        </div>

        <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
          Finding Your Scholarships
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          EduBridgeAI is analyzing your academic profile, financial fit,
          eligibility and deadlines.
        </p>

        <div className="mt-7 flex items-center justify-center gap-2">
          <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:-0.3s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.15s]" />
          <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
        </div>

        <p className="mt-4 text-[10px] font-black uppercase tracking-[0.18em] text-cyan-400/70">
          Scholarship Intelligence Engine
        </p>
      </motion.div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ScholarshipFinder() {
  const [formData, setFormData] =
    useState(defaultFormData);

  const [loading, setLoading] =
    useState(false);

  const [profileLoading, setProfileLoading] =
    useState(true);

  const [scholarships, setScholarships] =
    useState([]);

  const [query, setQuery] =
    useState("");

  const [filter, setFilter] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("match");

  // Stores scholarship IDs that are persisted in Firestore.
  const [bookmarked, setBookmarked] =
    useState([]);

  const [showAll, setShowAll] =
    useState(false);

  // Prevent duplicate scholarship requests caused by rapid double-clicks.
  // This lock is stronger than the button disabled state because React
  // state updates are asynchronous.
  const requestInProgressRef =
    useRef(false);

  // ==========================================================
  // LOAD PROFILE + SAVED SCHOLARSHIPS
  // ==========================================================

  useEffect(() => {
    loadProfile();
    loadSavedScholarshipIds();
  }, []);

  async function loadSavedScholarshipIds() {
    try {
      const saved =
        await getSavedScholarships();

      setBookmarked(
        saved
          .map(
            (scholarship) =>
              scholarship.scholarshipId ||
              getScholarshipId(
                scholarship
              )
          )
          .filter(Boolean)
      );
    } catch (error) {
      console.error(
        "Saved scholarship loading error:",
        error
      );
    }
  }

  async function loadProfile() {
    try {
      setProfileLoading(true);

      if (!auth.currentUser) {
        setProfileLoading(false);
        return;
      }

      const profile =
        await getProfile(
          auth.currentUser.uid
        );

      setFormData(
        (previous) => ({
          ...previous,

          country:
            profile?.country || "",

          major:
            profile?.major || "",

          percentage:
            profile?.percentage || "",

          sat:
            profile?.sat || "",
        })
      );
    } catch (error) {
      console.error(
        "Scholarship profile loading error:",
        error
      );

      toast.error(
        "Unable to load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

  // ==========================================================
  // FORM
  // ==========================================================

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );
  }

  // ==========================================================
  // FIND SCHOLARSHIPS
  // ==========================================================

  async function findScholarships() {
    // ----------------------------------------------------------
    // REQUEST LOCK
    // ----------------------------------------------------------

    if (
      requestInProgressRef.current
    ) {
      console.log(
        "⏳ Scholarship search already in progress."
      );

      return;
    }

    if (
      !formData.country ||
      !formData.major
    ) {
      toast.error(
        "Complete your academic profile before searching."
      );

      return;
    }

    const uid =
      auth.currentUser?.uid;

    if (!uid) {
      toast.error(
        "Please log in before searching for scholarships."
      );

      return;
    }

    requestInProgressRef.current =
      true;

    try {
      setLoading(true);
      setShowAll(false);

      console.log(
        "🎓 Starting scholarship search"
      );

      console.log(
        "👤 User UID:",
        uid
      );

      const response =
        await axios.post(
          `${API_BASE_URL}/scholarship-finder`,
          {
            ...formData,
            uid,
          },
          {
            timeout: 60000,
          }
        );

      const results =
        Array.isArray(
          response.data
        )
          ? response.data
          : [];

      setScholarships(results);

      if (results.length > 0) {
        // --------------------------------------------------------
        // NOTIFICATION
        // --------------------------------------------------------

        try {
          const notificationSettings =
            await getNotificationSettings(
              uid
            );

          if (
            notificationSettings.scholarshipAlerts !==
            false
          ) {
            await addDoc(
              collection(
                db,
                "users",
                uid,
                "notifications"
              ),
              {
                title:
                  "Scholarship Matches Found",

                description:
                  `We found ${results.length} scholarship ${
                    results.length === 1
                      ? "opportunity"
                      : "opportunities"
                  } matching your academic and financial profile.`,

                category:
                  "Scholarships",

                icon: "💰",

                color:
                  "bg-pink-500",

                priority:
                  "success",

                link:
                  "/scholarships",

                read: false,

                new: true,

                createdAt:
                  serverTimestamp(),
              }
            );
          }
        } catch (
          notificationError
        ) {
          console.error(
            "Scholarship notification error:",
            notificationError
          );
        }

        toast.success(
          `${results.length} scholarship opportunities found.`
        );
      } else {
        toast(
          "No matching scholarships found.",
          {
            icon: "🔎",
          }
        );
      }
    } catch (error) {
      console.error(
        "Scholarship finder error:",
        error
      );

      const message =
        error.response?.data
          ?.error ||
        error.message ||
        "Failed to fetch scholarships.";

      toast.error(message);
    } finally {
      requestInProgressRef.current =
        false;

      setLoading(false);
    }
  }

  // ==========================================================
  // BOOKMARKS / PERSISTENT SAVING
  // ==========================================================

  async function toggleBookmark(
    scholarship
  ) {
    const identifier =
      getScholarshipId(
        scholarship
      );

    if (!identifier) {
      toast.error(
        "Unable to identify this scholarship."
      );

      return;
    }

    const isSaved =
      bookmarked.includes(
        identifier
      );

    try {
      // --------------------------------------------------------
      // REMOVE
      // --------------------------------------------------------

      if (isSaved) {
        const savedScholarships =
          await getSavedScholarships();

        const existing =
          savedScholarships.find(
            (item) =>
              (item.scholarshipId ||
                getScholarshipId(
                  item
                )) ===
              identifier
          );

        if (existing) {
          await deleteScholarship(
            existing.id
          );
        }

        setBookmarked(
          (previous) =>
            previous.filter(
              (item) =>
                item !== identifier
            )
        );

        toast(
          "Removed from saved scholarships.",
          {
            icon: "↩",
          }
        );

        return;
      }

      // --------------------------------------------------------
      // SAVE
      // --------------------------------------------------------

      const result =
        await saveScholarship(
          scholarship
        );

      if (
        result?.success ===
        false
      ) {
        await loadSavedScholarshipIds();

        toast(
          result.message ||
            "Scholarship already saved.",
          {
            icon: "🔖",
          }
        );

        return;
      }

      setBookmarked(
        (previous) =>
          previous.includes(
            identifier
          )
            ? previous
            : [
                ...previous,
                identifier,
              ]
      );

      toast.success(
        "Scholarship saved."
      );
    } catch (error) {
      console.error(
        "Scholarship bookmark error:",
        error
      );

      toast.error(
        error?.message ||
          "Unable to save scholarship."
      );
    }
  }

  function isBookmarked(
    scholarship
  ) {
    const identifier =
      getScholarshipId(
        scholarship
      );

    return bookmarked.includes(
      identifier
    );
  }

  // ==========================================================
  // FILTER + SEARCH + SORT
  // ==========================================================

  const processedScholarships =
    useMemo(() => {
      let results = [
        ...scholarships,
      ];

      if (query.trim()) {
        const normalizedQuery =
          query
            .toLowerCase();

        results =
          results.filter(
            (scholarship) => {
              const searchableText = [
                scholarship.name,
                scholarship.organization,
                scholarship.amount,
                scholarship.deadline,
                scholarship.priority,
                scholarship.difficulty,
                scholarship.eligibility,
                scholarship.reason,
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

              return searchableText.includes(
                normalizedQuery
              );
            }
          );
      }

      if (
        filter === "strong"
      ) {
        results =
          results.filter(
            (scholarship) =>
              getMatchNumber(
                scholarship.match
              ) >= 70
          );
      }

      if (
        filter === "exceptional"
      ) {
        results =
          results.filter(
            (scholarship) =>
              getMatchNumber(
                scholarship.match
              ) >= 90
          );
      }

      if (
        filter === "deadline"
      ) {
        results =
          results.filter(
            (scholarship) => {
              const status =
                getDeadlineStatus(
                  scholarship.deadline
                );

              return (
                status.type ===
                  "urgent" ||
                status.type ===
                  "soon"
              );
            }
          );
      }

      if (
        filter === "saved"
      ) {
        results =
          results.filter(
            (scholarship) =>
              isBookmarked(
                scholarship
              )
          );
      }

      if (
        sortBy === "match"
      ) {
        results.sort(
          (a, b) =>
            getMatchNumber(
              b.match
            ) -
            getMatchNumber(
              a.match
            )
        );
      }

      if (
        sortBy === "deadline"
      ) {
        results.sort(
          (a, b) => {
            const dateA =
              getDeadlineDate(
                a.deadline
              );

            const dateB =
              getDeadlineDate(
                b.deadline
              );

            if (!dateA) return 1;

            if (!dateB) return -1;

            return dateA - dateB;
          }
        );
      }

      if (
        sortBy === "name"
      ) {
        results.sort(
          (a, b) =>
            String(
              a.name || ""
            ).localeCompare(
              String(
                b.name || ""
              )
            )
        );
      }

      return results;
    }, [
      scholarships,
      query,
      filter,
      sortBy,
      bookmarked,
    ]);

  const visibleScholarships =
    showAll
      ? processedScholarships
      : processedScholarships.slice(
          0,
          PAGE_SIZE
        );

  // ==========================================================
  // STATS
  // ==========================================================

  const scholarshipStats =
    useMemo(() => {
      const scores =
        scholarships.map(
          (scholarship) =>
            getMatchNumber(
              scholarship.match
            )
        );

      const highestMatch =
        scores.length > 0
          ? Math.max(
              ...scores
            )
          : 0;

      const strongMatches =
        scores.filter(
          (score) =>
            score >= 70
        ).length;

      const deadlineAlerts =
        scholarships.filter(
          (scholarship) =>
            getDeadlineStatus(
              scholarship.deadline
            ).type ===
            "urgent"
        ).length;

      return {
        total:
          scholarships.length,

        strongMatches,

        highestMatch,

        deadlineAlerts,
      };
    }, [
      scholarships,
    ]);

  // ==========================================================
  // PROFILE LOADING
  // ==========================================================

  if (profileLoading) {
    return (
      <>
        <Sidebar />

        <main className="ml-72 min-h-screen bg-slate-50 dark:bg-slate-950 px-6 py-10 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="flex min-h-[75vh] items-center justify-center">
              <div className="text-center">
                <motion.div
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400"
                >
                  <Icon
                    name="sparkles"
                    size={28}
                  />
                </motion.div>

                <h1 className="mt-6 text-2xl font-black text-slate-900 dark:text-white">
                  Preparing Scholarship Intelligence
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Synchronizing your admissions profile...
                </p>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <>
      {loading && (
        <ScholarshipLoadingOverlay />
      )}

      <Sidebar />

      <main className="ml-72 min-h-screen overflow-x-hidden bg-slate-50 dark:bg-slate-950 px-5 py-7 text-slate-900 dark:text-white transition-colors duration-300 lg:px-10">
        <div className="mx-auto max-w-[1400px]">
          {/* ==================================================
              HERO
          ================================================== */}

          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.6,
            }}
            className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#102a62] via-[#17245d] to-[#34156c] p-7 shadow-[0_30px_100px_rgba(30,64,175,0.18)] lg:p-10"
          >
            {/* ambient lights */}

            <motion.div
              animate={{
                x: [
                  0,
                  25,
                  0,
                ],
                y: [
                  0,
                  -20,
                  0,
                ],
              }}
              transition={{
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-cyan-400/10 blur-3xl"
            />

            <motion.div
              animate={{
                x: [
                  0,
                  -20,
                  0,
                ],
                y: [
                  0,
                  20,
                  0,
                ],
              }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="pointer-events-none absolute -bottom-48 left-1/3 h-96 w-96 rounded-full bg-purple-500/20 blur-3xl"
            />

            <div className="relative z-10">
              <div className="flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-4xl">
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-4 py-2 text-[10px] font-black uppercase tracking-[0.17em] text-blue-100 backdrop-blur-xl">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />

                    AI Financial Aid Intelligence
                  </div>

                  <h1 className="mt-5 text-4xl font-black tracking-[-0.04em] sm:text-5xl lg:text-6xl">
                    Scholarship{" "}
                    <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent">
                      Intelligence
                    </span>
                  </h1>

                  <p className="mt-5 max-w-3xl text-sm leading-7 text-blue-100/85 sm:text-base">
                    Discover funding opportunities selected around
                    your academic profile, intended major, financial
                    situation and admissions goals.
                  </p>

                  {/* STATS */}

                  <motion.div
                    variants={
                      containerVariants
                    }
                    initial="hidden"
                    animate="visible"
                    className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
                  >
                    <StatCard
                      icon="award"
                      label="Opportunities"
                      value={
                        scholarshipStats.total
                      }
                      accent="from-blue-400 to-cyan-400"
                    />

                    <StatCard
                      icon="target"
                      label="Strong Matches"
                      value={
                        scholarshipStats.strongMatches
                      }
                      accent="from-emerald-400 to-cyan-400"
                    />

                    <StatCard
                      icon="trend"
                      label="Best Match"
                      value={
                        scholarshipStats.highestMatch
                          ? `${scholarshipStats.highestMatch}%`
                          : "—"
                      }
                      accent="from-purple-400 to-fuchsia-400"
                    />

                    <StatCard
                      icon="calendar"
                      label="Deadline Alerts"
                      value={
                        scholarshipStats.deadlineAlerts
                      }
                      accent="from-amber-400 to-orange-400"
                    />
                  </motion.div>
                </div>

                <motion.div
                  animate={{
                    y: [
                      0,
                      -7,
                      0,
                    ],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-[2rem] border border-white/15 bg-white/[0.08] shadow-2xl backdrop-blur-xl lg:flex"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-[0_20px_50px_rgba(79,70,229,0.35)]">
                    <Icon
                      name="award"
                      size={38}
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.section>

          {/* ==================================================
              PROFILE
          ================================================== */}

          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 0.15,
              duration: 0.5,
            }}
            className="mt-7 overflow-hidden rounded-[2rem] border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#081123]/90 shadow-[0_25px_80px_rgba(0,0,0,0.18)] backdrop-blur-xl"
          >
            <div className="border-b border-white/[0.07] p-6 lg:p-7">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                    <Icon
                      name="target"
                      size={23}
                    />
                  </div>

                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-400">
                      Matching engine
                    </p>

                    <h2 className="mt-1 text-xl font-black text-slate-900 dark:text-white">
                      Your scholarship profile
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      EduBridgeAI uses these signals to personalize
                      your results.
                    </p>
                  </div>
                </div>

                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-[10px] font-black text-emerald-300">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full border border-emerald-400/30">
                    <Icon
                      name="check"
                      size={10}
                    />
                  </span>

                  Profile synchronized
                </div>
              </div>
            </div>

            <div className="p-6 lg:p-7">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <ProfileField
                  label="Country"
                  value={
                    formData.country
                  }
                  icon="building"
                />

                <ProfileField
                  label="Intended Major"
                  value={
                    formData.major
                  }
                  icon="target"
                />

                <ProfileField
                  label="Academic Score"
                  value={
                    formData.percentage
                      ? `${formData.percentage}%`
                      : ""
                  }
                  icon="trend"
                />

                <ProfileField
                  label="SAT Score"
                  value={
                    formData.sat
                  }
                  icon="award"
                />
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_auto]">
                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Annual Family Income
                  </label>

                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">
                      $
                    </span>

                    <input
                      type="number"
                      name="income"
                      value={
                        formData.income
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Annual family income in USD"
                      className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-9 pr-5 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400/40 focus:bg-slate-50 focus:ring-4 focus:ring-blue-500/10 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-white dark:placeholder:text-slate-600 dark:focus:bg-white/[0.05]"
                    />
                  </div>
                </div>

                <div className="lg:min-w-[340px]">
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">
                    Financial Aid Preference
                  </label>

                  <select
                    name="financialAid"
                    value={
                      formData.financialAid
                    }
                    onChange={
                      handleChange
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 outline-none transition-all focus:border-blue-400/40 focus:bg-slate-50 focus:ring-4 focus:ring-blue-500/10 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-white dark:focus:bg-white/[0.05]"
                  >
                    <option
                      value="Yes"
                      className="bg-slate-900"
                    >
                      Yes — I need financial assistance
                    </option>

                    <option
                      value="No"
                      className="bg-slate-900"
                    >
                      No — merit scholarships
                    </option>
                  </select>
                </div>
              </div>

              <motion.button
                type="button"
                onClick={
                  findScholarships
                }
                disabled={loading}
                whileHover={
                  !loading
                    ? { y: -2 }
                    : {}
                }
                whileTap={
                  !loading
                    ? { scale: 0.99 }
                    : {}
                }
                className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 text-sm font-black text-white shadow-[0_15px_40px_rgba(79,70,229,0.22)] transition-all hover:shadow-[0_20px_50px_rgba(79,70,229,0.32)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <span className="relative flex h-6 w-6 items-center justify-center">
                      <span className="absolute inset-0 animate-spin rounded-full border-2 border-white/20 border-t-cyan-300 border-r-violet-300" />

                      <span className="h-2 w-2 animate-pulse rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                    </span>

                    <span className="flex items-center gap-1">
                      Finding scholarship matches

                      <span className="inline-flex w-5 justify-start">
                        <span className="animate-pulse">
                          .
                        </span>

                        <span className="animate-pulse [animation-delay:150ms]">
                          .
                        </span>

                        <span className="animate-pulse [animation-delay:300ms]">
                          .
                        </span>
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <Icon
                      name="sparkles"
                      size={18}
                    />

                    Find My Scholarship Opportunities

                    <Icon
                      name="arrow"
                      size={17}
                    />
                  </>
                )}
              </motion.button>
            </div>
          </motion.section>

          {/* ==================================================
              RESULTS / EMPTY
          ================================================== */}

          {scholarships.length === 0 &&
          !loading ? (
            <motion.section
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="mt-7 rounded-[2rem] border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#081123]/80 px-6 py-20 text-center"
            >
              <motion.div
                animate={{
                  y: [
                    0,
                    -6,
                    0,
                  ],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500/15 to-purple-500/15 text-blue-300"
              >
                <Icon
                  name="award"
                  size={34}
                />
              </motion.div>

              <h2 className="mt-7 text-2xl font-black tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Find funding built around your profile
              </h2>

              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                Generate personalized scholarship opportunities
                based on your academic profile, intended major,
                finances and eligibility.
              </p>

              <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  [
                    "award",
                    "Academic fit",
                  ],
                  [
                    "target",
                    "Major alignment",
                  ],
                  [
                    "dollar",
                    "Financial fit",
                  ],
                  [
                    "calendar",
                    "Deadline awareness",
                  ],
                ].map(
                  ([
                    icon,
                    title,
                  ]) => (
                    <div
                      key={
                        title
                      }
                      className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition-all hover:-translate-y-1 hover:border-blue-400/20 dark:border-white/[0.07] dark:bg-white/[0.025]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                        <Icon
                          name={icon}
                          size={18}
                        />
                      </div>

                      <p className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-300">
                        {title}
                      </p>
                    </div>
                  )
                )}
              </div>
            </motion.section>
          ) : loading ? (
            <section className="mt-7 space-y-5">
              <ScholarshipSkeleton />
              <ScholarshipSkeleton />
            </section>
          ) : (
            <motion.section
              variants={
                containerVariants
              }
              initial="hidden"
              animate="visible"
              className="mt-8"
            >
              {/* RESULTS HEADER */}

              <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                    AI analysis complete
                  </div>

                  <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                    Your scholarship matches
                  </h2>

                  <p className="mt-2 text-sm text-slate-500">
                    Ranked by profile compatibility and funding relevance.
                  </p>
                </div>

                {/* SEARCH */}

                <div className="w-full xl:max-w-sm">
                  <div className="relative flex h-12 w-full items-center overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all focus-within:border-blue-400/30 focus-within:bg-slate-50 focus-within:ring-4 focus-within:ring-blue-500/10 dark:border-white/[0.08] dark:bg-white/[0.035] dark:focus-within:bg-white/[0.05]">
                    <span className="pointer-events-none absolute left-4 top-1/2 z-10 flex -translate-y-1/2 items-center text-slate-500">
                      <Icon
                        name="search"
                        size={18}
                      />
                    </span>

                    <input
                      type="text"
                      value={query}
                      onChange={(
                        event
                      ) =>
                        setQuery(
                          event.target
                            .value
                        )
                      }
                      placeholder="Search scholarships..."
                      className="h-full w-full min-w-0 bg-transparent py-3.5 pl-11 pr-4 text-sm font-medium text-slate-900 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-600"
                    />
                  </div>
                </div>
              </div>

              {/* FILTER BAR */}

              <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white dark:border-white/[0.07] dark:bg-[#081123]/80 p-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="mr-1 flex items-center gap-2 px-2 text-slate-500">
                    <Icon
                      name="filter"
                      size={15}
                    />

                    <span className="text-[10px] font-black uppercase tracking-[0.14em]">
                      Filter
                    </span>
                  </div>

                  {[
                    [
                      "all",
                      "All",
                    ],
                    [
                      "strong",
                      "Strong matches",
                    ],
                    [
                      "exceptional",
                      "90%+ matches",
                    ],
                    [
                      "deadline",
                      "Deadline soon",
                    ],
                    [
                      "saved",
                      "Saved",
                    ],
                  ].map(
                    ([
                      value,
                      label,
                    ]) => (
                      <button
                        key={
                          value
                        }
                        type="button"
                        onClick={() =>
                          setFilter(
                            value
                          )
                        }
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition-all ${
                          filter ===
                          value
                            ? "bg-blue-500/15 text-blue-300 shadow-inner"
                            : "text-slate-500 hover:bg-white/[0.04] hover:text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden text-[10px] font-black uppercase tracking-[0.14em] text-slate-600 sm:block">
                    Sort
                  </span>

                  <select
                    value={sortBy}
                    onChange={(
                      event
                    ) =>
                      setSortBy(
                        event.target
                          .value
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 outline-none dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-700 dark:text-slate-300"
                  >
                    <option
                      value="match"
                      className="bg-slate-900"
                    >
                      Best match
                    </option>

                    <option
                      value="deadline"
                      className="bg-slate-900"
                    >
                      Deadline
                    </option>

                    <option
                      value="name"
                      className="bg-slate-900"
                    >
                      Name
                    </option>
                  </select>
                </div>
              </div>

              {/* RESULT COUNT */}

              <div className="mb-5 mt-6 flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600">
                  Showing{" "}
                  <span className="text-slate-500 dark:text-slate-400">
                    {
                      visibleScholarships.length
                    }
                  </span>{" "}
                  of{" "}
                  <span className="text-slate-500 dark:text-slate-400">
                    {
                      processedScholarships.length
                    }
                  </span>{" "}
                  opportunities
                </p>

                {query ||
                filter !==
                  "all" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery(
                        ""
                      );

                      setFilter(
                        "all"
                      );
                    }}
                    className="text-xs font-bold text-blue-400 hover:text-blue-300"
                  >
                    Clear filters
                  </button>
                ) : null}
              </div>

              {/* RESULTS */}

              {visibleScholarships.length >
              0 ? (
                <div className="space-y-5">
                  <AnimatePresence mode="popLayout">
                    {visibleScholarships.map(
                      (
                        scholarship,
                        index
                      ) => (
                        <ScholarshipCard
                          key={`${getScholarshipId(
                            scholarship
                          )}-${index}`}
                          scholarship={
                            scholarship
                          }
                          index={
                            index
                          }
                          bookmarked={isBookmarked(
                            scholarship
                          )}
                          onBookmark={
                            toggleBookmark
                          }
                        />
                      )
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="rounded-[1.75rem] border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#081123] px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/[0.04]">
                    <Icon
                      name="search"
                      size={24}
                    />
                  </div>

                  <h3 className="mt-5 text-xl font-black text-slate-900 dark:text-white">
                    No scholarships match these filters
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Try removing a filter or searching for another scholarship.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setQuery(
                        ""
                      );

                      setFilter(
                        "all"
                      );
                    }}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                  >
                    Reset filters
                  </button>
                </div>
              )}

              {/* LOAD MORE */}

              {processedScholarships.length >
                PAGE_SIZE &&
                !showAll && (
                  <div className="mt-7 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setShowAll(
                          true
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-6 py-3 text-sm font-bold text-slate-300 transition-all hover:-translate-y-0.5 hover:border-blue-400/20 hover:bg-white/[0.06] hover:text-white"
                    >
                      View all{" "}
                      {
                        processedScholarships.length
                      }{" "}
                      opportunities

                      <Icon
                        name="arrow"
                        size={16}
                      />
                    </button>
                  </div>
                )}
            </motion.section>
          )}

          {/* ==================================================
              STRATEGY FOOTER
          ================================================== */}

          <motion.section
            initial={{
              opacity: 0,
              y: 15,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            className="mt-8 rounded-[2rem] border border-slate-200 bg-white dark:border-white/[0.07] dark:bg-[#081123]/80 p-7"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-blue-400">
                  EduBridgeAI funding strategy
                </p>

                <h2 className="mt-2 text-2xl font-black text-slate-900 dark:text-white">
                  Save promising opportunities now.
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-500">
                  Your saved scholarships remain connected to your account,
                  so you can return to them later without running the search again.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-blue-400/10 bg-blue-500/5 px-4 py-3">
                <Icon
                  name="bookmark"
                  size={20}
                />

                <div>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Saved scholarships
                  </p>

                  <p className="text-sm font-black text-blue-300">
                    {bookmarked.length}
                  </p>
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </main>
    </>
  );
}