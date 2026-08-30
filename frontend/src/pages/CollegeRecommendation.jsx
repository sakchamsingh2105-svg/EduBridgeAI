import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  AcademicCapIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  ClipboardDocumentIcon,
  ClockIcon,
  CurrencyDollarIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  GlobeAltIcon,
  HeartIcon,
  LightBulbIcon,
  MapPinIcon,
  SparklesIcon,
  TrophyIcon,
} from "@heroicons/react/24/outline";

import toast from "react-hot-toast";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { getProfile } from "../services/profileService";

import {
  saveUniversity as saveUniversityToFirestore,
  getSavedUniversities,
  deleteUniversity as deleteSavedUniversity,
} from "../services/universityService";

import {
  saveRecommendation,
} from "../services/recommendationService";

import {
  getScholarshipId,
  getSavedScholarships,
  saveScholarship,
  deleteScholarship,
} from "../services/scholarshipService";

import AILoader from "../components/ui/AILoader";
import Sidebar from "../components/sidebar/Sidebar";

import { Button } from "@/components/ui/Button";

import { exportPDF } from "../utils/exportPDF";

import API_BASE_URL from "../config";

// ============================================================
// CONFIG
// ============================================================

const CATEGORY_CONFIG = {
  reach: {
    label: "Reach",
    description:
      "Highly ambitious universities where admission is especially competitive.",
    icon: "🔥",
    classes:
      "border-red-200 dark:border-red-900/50 bg-red-50/60 dark:bg-red-950/20",
    badge:
      "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  },

  target: {
    label: "Target",
    description:
      "Universities where your profile may be reasonably competitive.",
    icon: "🎯",
    classes:
      "border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/20",
    badge:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  },

  safety: {
    label: "Safety",
    description:
      "More attainable options that help create a balanced application list.",
    icon: "🛡️",
    classes:
      "border-green-200 dark:border-green-900/50 bg-green-50/60 dark:bg-green-950/20",
    badge:
      "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  },
};

// ============================================================
// HELPERS
// ============================================================

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function getUniversityName(university) {
  if (!university) return "Recommended University";

  const directName =
    university.name ||
    university.universityName ||
    university.schoolName ||
    university.collegeName ||
    university.institutionName ||
    university.officialName ||
    (typeof university.university === "string"
      ? university.university
      : null) ||
    university.title ||
    university.label;

  if (directName) return String(directName);

  const rawId =
    university.universityId ||
    university.id ||
    university.slug ||
    university.schoolId;

  if (rawId) {
    return String(rawId)
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return "Recommended University";
}

function getUniversityId(university) {
  if (!university) return null;

  const explicitId =
    university.universityId ||
    university.id ||
    university.slug ||
    university.schoolId;

  if (explicitId) return String(explicitId);

  const name = getUniversityName(university);
  const website =
    university.officialWebsite ||
    university.website ||
    university.admissionsWebsite ||
    "";

  const seed = `${name}|${website}`.toLowerCase().trim();

  if (!seed) return null;

  return `university_${seed
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")}`;
}

function formatChance(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "N/A";
  }

  return `${Math.max(
    0,
    Math.min(100, Math.round(number))
  )}%`;
}

function formatScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "N/A";
  }

  return Math.max(
    0,
    Math.min(100, Math.round(number))
  );
}

function deadlineBadge(status) {
  if (status === "verified") {
    return {
      label: "Verified reference",
      className:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
    };
  }

  return {
    label: "Future cycle not verified",
    className:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  };
}

function getDeadlineText(university) {
  if (university?.deadlineDate) {
    return university.deadlineDate;
  }

  return "Not yet officially published";
}

// ============================================================
// ANIMATION
// ============================================================

const containerVariants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.45,
    },
  },
};

// ============================================================
// UNIVERSITY CARD
// ============================================================

function UniversityCard({
  university,
  category,
  onSave,
  isSaved = false,
}) {
  const config =
    CATEGORY_CONFIG[category] ||
    CATEGORY_CONFIG.target;

  const badge =
    deadlineBadge(
      university?.deadlineStatus
    );

  return (
    <motion.div
      variants={itemVariants}
      className="group rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className="h-1.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 mb-6" />
      <div className="flex flex-col gap-5">

        {/* HEADER */}

        <div className="flex justify-between gap-4">

          <div>

            <div className="flex items-center gap-3 mb-3">

              <span className="text-3xl">
                {config.icon}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${config.badge}`}
              >
                {config.label}
              </span>

            </div>

            <h3 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              {getUniversityName(university)}
            </h3>

            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 dark:text-slate-400">
              <MapPinIcon className="w-4 h-4" />

              {university?.location ||
                "United States"}
            </div>

          </div>

          <button
            type="button"
            onClick={() =>
              onSave(university)
            }
            aria-pressed={isSaved}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm hover:scale-110 transition flex-shrink-0 border ${
              isSaved
                ? "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/50"
                : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            }`}
            title={isSaved ? "Remove from saved universities" : "Save university"}
          >
            <HeartIcon
              className={`w-5 h-5 transition ${
                isSaved
                  ? "text-red-500 fill-red-500"
                  : "text-slate-500 dark:text-slate-300"
              }`}
            />
          </button>

        </div>

        {/* SCORES */}

        <div className="grid grid-cols-2 gap-4">

          <div className="rounded-2xl bg-white/80 dark:bg-slate-900/70 p-4">

            <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 dark:text-slate-400">
              Fit Score
            </p>

            <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mt-1">
              {formatScore(
                university?.fitScore
              )}
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Profile compatibility
            </p>

          </div>

          <div className="rounded-2xl bg-white/80 dark:bg-slate-900/70 p-4">

            <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 dark:text-slate-400">
              AI Estimate
            </p>

            <p className="text-3xl font-black text-purple-600 dark:text-purple-400 mt-1">
              {formatChance(
                university?.estimatedChance
              )}
            </p>

            <p className="text-xs text-slate-500 mt-1">
              Advisory estimate
            </p>

          </div>

        </div>

        {/* WHY */}

        <div>

          <h4 className="font-bold text-slate-900 dark:text-white mb-3">
            Why this university?
          </h4>

          <ul className="space-y-2">

            {asArray(
              university?.whyItFits
            )
              .slice(0, 4)
              .map(
                (reason, index) => (
                  <li
                    key={index}
                    className="flex gap-2 text-sm leading-6 text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircleIcon className="w-5 h-5 flex-shrink-0 text-green-500 mt-0.5" />

                    <span>
                      {reason}
                    </span>
                  </li>
                )
              )}

          </ul>

        </div>

        {/* DEADLINE */}

        <div className="rounded-2xl bg-white/80 dark:bg-slate-900/70 p-5">

          <div className="flex justify-between items-start gap-3">

            <div>

              <div className="flex items-center gap-2">

                <ClockIcon className="w-5 h-5 text-blue-500" />

                <h4 className="font-bold text-slate-900 dark:text-white">
                  Application Deadline
                </h4>

              </div>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                {university?.deadlineLabel ||
                  "Application deadline"}
              </p>

            </div>

            <span
              className={`text-xs font-bold rounded-full px-3 py-1 ${badge.className}`}
            >
              {badge.label}
            </span>

          </div>

          <div className="mt-4">

            <p className="text-xl font-black text-slate-900 dark:text-white">
              {getDeadlineText(
                university
              )}
            </p>

            {university?.deadlineTime && (
              <p className="text-sm text-slate-500 mt-1">
                {university.deadlineTime}
              </p>
            )}

            {university?.deadlineCycle && (
              <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold mt-2">
                Reference cycle:{" "}
                {university.deadlineCycle}
              </p>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-5">
              {university?.deadlineNote ||
                "Check the official admissions website before submitting."}
            </p>

          </div>

        </div>

        {/* COST + ADMISSION */}

        <div className="grid md:grid-cols-2 gap-4">

          <div className="rounded-2xl bg-white/80 dark:bg-slate-900/70 p-5">

            <div className="flex gap-2 items-center">

              <CurrencyDollarIcon className="w-5 h-5 text-green-500" />

              <h4 className="font-bold text-slate-900 dark:text-white">
                Cost
              </h4>

            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              {university?.estimatedAnnualCost ||
                "See official university cost information."}
            </p>

          </div>

          <div className="rounded-2xl bg-white/80 dark:bg-slate-900/70 p-5">

            <div className="flex gap-2 items-center">

              <AcademicCapIcon className="w-5 h-5 text-purple-500" />

              <h4 className="font-bold text-slate-900 dark:text-white">
                Admission
              </h4>

            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              {university?.admissionDifficulty ||
                "Competitive"}
            </p>

          </div>

        </div>

        {/* FINANCIAL AID */}

        {university?.financialAidNote && (
          <div className="rounded-2xl bg-purple-50 dark:bg-purple-950/20 p-5">

            <p className="text-xs font-black uppercase tracking-wide text-purple-600 dark:text-purple-400">
              Financial Aid
            </p>

            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-6">
              {university.financialAidNote}
            </p>

          </div>
        )}

        {/* LINKS */}

        <div className="flex flex-wrap gap-3">

          {university?.officialWebsite && (
            <a
              href={
                university.officialWebsite
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 text-white px-4 py-3 text-sm font-bold hover:bg-slate-700 transition"
            >
              <GlobeAltIcon className="w-4 h-4" />

              University

              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            </a>
          )}

          {university?.admissionsWebsite && (
            <a
              href={
                university.admissionsWebsite
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-600 px-4 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition"
            >
              Admissions

              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
            </a>
          )}

        </div>

      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function CollegeRecommendation() {

  const [profile, setProfile] =
    useState(null);

  const [report, setReport] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [generating, setGenerating] =
    useState(false);

  const [saved, setSaved] =
    useState(false);

  const [savedUniversityIds, setSavedUniversityIds] =
    useState(() => {
      try {
        const stored = JSON.parse(
          localStorage.getItem("edubridge_saved_universities") || "[]"
        );

        return new Set(
          stored
            .map((item) => getUniversityId(item))
            .filter(Boolean)
        );
      } catch {
        return new Set();
      }
    });

  const [savedScholarshipIds, setSavedScholarshipIds] = useState(() => new Set());

  const reportRef =
    useRef(null);

  // ==========================================================
  // LOAD PROFILE
  // ==========================================================

  useEffect(() => {
    loadProfile();
    loadSavedUniversities();
    loadSavedScholarships();
  }, []);

  async function loadSavedScholarships() {
    if (!auth.currentUser) return;

    try {
      const scholarships = await getSavedScholarships();

      setSavedScholarshipIds(
        new Set(
          scholarships
            .map((scholarship) => scholarship.scholarshipId || getScholarshipId(scholarship))
            .filter(Boolean)
        )
      );
    } catch (error) {
      console.error("Load saved scholarships error:", error);
    }
  }

  async function loadSavedUniversities() {
    if (!auth.currentUser) return;

    try {
      const universities = await getSavedUniversities();

      setSavedUniversityIds(
        new Set(
          universities
            .map((university) => getUniversityId(university))
            .filter(Boolean)
        )
      );
    } catch (error) {
      console.error("Load saved universities error:", error);
    }
  }

  async function loadProfile() {

    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {

      const data =
        await getProfile(
          auth.currentUser.uid
        );

      setProfile(data);

    } catch (error) {

      console.error(
        "Profile load error:",
        error
      );

      toast.error(
        "Unable to load your profile."
      );

    } finally {

      setLoading(false);

    }
  }

  // ==========================================================
  // GENERATE
  // ==========================================================

  async function generateRecommendations() {

    if (generating) {
      return;
    }

    if (!profile) {

      toast.error(
        "Please complete your profile first."
      );

      return;
    }

    if (!auth.currentUser) {

      toast.error(
        "Please sign in again."
      );

      return;
    }

    setGenerating(true);
    setSaved(false);

    try {

      const response =
        await fetch(
          `${API_BASE_URL}/college-recommendation`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              profile,
            }),
          }
        );

      let data = null;

      try {

        data =
          await response.json();

      } catch {

        throw new Error(
          "The backend returned an invalid response. Please restart the backend and try again."
        );

      }

      if (!response.ok) {

        throw new Error(
          data?.error ||
            "Unable to generate recommendations."
        );

      }

      if (!data?.success) {

        throw new Error(
          data?.error ||
            "Recommendation engine failed."
        );

      }

      if (!data?.recommendations) {

        throw new Error(
          "The recommendation report was empty."
        );

      }

      setReport(
        data.recommendations
      );

      // ------------------------------------------------------
      // SAVE REPORT
      // ------------------------------------------------------

      try {

        await saveRecommendation(
          auth.currentUser.uid,
          JSON.stringify(
            data.recommendations
          ),
          profile
        );

        setSaved(true);

      } catch (saveError) {

        console.error(
          "Save recommendation error:",
          saveError
        );

        toast.error(
          "Report generated, but could not be saved."
        );

      }

      // ------------------------------------------------------
      // NOTIFICATION
      // ------------------------------------------------------

      if (auth.currentUser) {
        try {
          await addDoc(
            collection(
              db,
              "users",
              auth.currentUser.uid,
              "notifications"
            ),
            {
              title:
                "University Recommendations Ready",
              description:
                "Your personalized university recommendations and admissions strategy are ready to review.",
              category:
                "College Recommendation",
              icon:
                "🎓",
              color:
                "bg-indigo-500",
              priority:
                "success",
              link:
                "/college-recommendation",
              read:
                false,
              new:
                true,
              createdAt:
                serverTimestamp(),
            }
          );
        } catch (notificationError) {
          console.error(
            "College recommendation notification error:",
            notificationError
          );
        }
      }

      toast.success(
        "Your personalized AI report is ready!"
      );

      setTimeout(() => {

        reportRef.current?.scrollIntoView(
          {
            behavior: "smooth",
            block: "start",
          }
        );

      }, 250);

    } catch (error) {

      console.error(
        "College recommendation error:",
        error
      );

      toast.error(
        error?.message ||
          "Failed to generate recommendations."
      );

    } finally {

      setGenerating(false);

    }
  }

  // ==========================================================
  // COPY
  // ==========================================================

  async function copyReport() {

    if (!report) {
      return;
    }

    try {

      await navigator.clipboard.writeText(
        JSON.stringify(
          report,
          null,
          2
        )
      );

      toast.success(
        "Report copied!"
      );

    } catch (error) {

      console.error(error);

      toast.error(
        "Copy failed."
      );

    }
  }

  // ==========================================================
  // PDF
  // ==========================================================

  async function downloadPDF() {

    if (!report) {
      return;
    }

    try {

      const text =
        buildPDFText(
          report
        );

      await exportPDF(
        "EduBridgeAI — Personalized University Report",
        text
      );

      toast.success(
        "PDF exported successfully!"
      );

    } catch (error) {

      console.error(error);

      toast.error(
        "Failed to export PDF."
      );

    }
  }

  // ==========================================================
  // SAVE / UNSAVE UNIVERSITY
  // ==========================================================

  async function saveUniversity(university) {
    const universityId = getUniversityId(university);
    const universityName = getUniversityName(university);

    if (!universityId) {
      toast.error("Unable to identify this university.");
      return;
    }

    if (!auth.currentUser) {
      toast.error("Please sign in again.");
      return;
    }

    try {
      // Check Firestore so the heart reflects the actual saved-university list.
      const savedUniversities = await getSavedUniversities();
      const existing = savedUniversities.find(
        (item) => getUniversityId(item) === universityId
      );

      if (existing) {
        await deleteSavedUniversity(existing.id);

        setSavedUniversityIds((previous) => {
          const next = new Set(previous);
          next.delete(universityId);
          return next;
        });

        toast.success(`${universityName} removed from saved universities.`);
        return;
      }

      const itemToSave = {
        ...university,
        universityId,
        name: universityName,
      };

      const result = await saveUniversityToFirestore(itemToSave);

      if (result?.success === false) {
        // The service reports duplicates instead of creating another document.
        await loadSavedUniversities();
        toast.success(result.message || `${universityName} is already saved.`);
        return;
      }

      setSavedUniversityIds((previous) => {
        const next = new Set(previous);
        next.add(universityId);
        return next;
      });

      toast.success(`${universityName} saved!`);
    } catch (error) {
      console.error("Save university error:", error);
      toast.error(
        error?.message || "Unable to save university."
      );
    }
  }

  // ==========================================================
  // SAVE / UNSAVE SCHOLARSHIP
  // ==========================================================

  async function saveScholarshipFromRecommendation(scholarship) {
    const scholarshipId = getScholarshipId(scholarship);

    if (!scholarshipId) {
      toast.error("Unable to identify this scholarship.");
      return;
    }

    if (!auth.currentUser) {
      toast.error("Please sign in again.");
      return;
    }

    const isSaved = savedScholarshipIds.has(scholarshipId);

    try {
      if (isSaved) {
        const savedScholarships = await getSavedScholarships();
        const existing = savedScholarships.find(
          (item) =>
            (item.scholarshipId || getScholarshipId(item)) === scholarshipId
        );

        if (existing) {
          await deleteScholarship(existing.id);
        }

        setSavedScholarshipIds((previous) => {
          const next = new Set(previous);
          next.delete(scholarshipId);
          return next;
        });

        toast("Scholarship removed from saved scholarships.", {
          icon: "↩",
        });
        return;
      }

      const result = await saveScholarship(scholarship);

      if (result?.success === false) {
        await loadSavedScholarships();
        toast(result.message || "Scholarship already saved.", { icon: "🔖" });
        return;
      }

      setSavedScholarshipIds((previous) => {
        const next = new Set(previous);
        next.add(scholarshipId);
        return next;
      });

      toast.success("Scholarship saved.");
    } catch (error) {
      console.error("Save recommendation scholarship error:", error);
      toast.error(error?.message || "Unable to save scholarship.");
    }
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (
      <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">

        <Sidebar />

        <div className="flex-1 ml-72 min-w-0 flex items-center justify-center bg-slate-50 dark:bg-slate-950">

          <div className="text-center">

          <AILoader />

          <h1 className="mt-8 text-2xl font-black text-slate-900 dark:text-white">
            Loading your profile
          </h1>

          <p className="mt-2 text-slate-500">
            Preparing your AI admissions workspace...
          </p>

          </div>

        </div>

      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (

    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950">

      <Sidebar />

      <div className="flex-1 ml-72 min-w-0">

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">

      <AnimatePresence>

        {generating && (

          <motion.div
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center"
          >

            <div className="rounded-3xl bg-white dark:bg-slate-900 p-10 shadow-2xl text-center max-w-md mx-6">

              <div className="relative mx-auto w-24 h-24 flex items-center justify-center" aria-label="Generating college recommendations" role="status">

                <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-700" />

                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 border-r-indigo-600 animate-spin" />

                <div className="absolute inset-3 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-lg flex items-center justify-center">
                  <span className="text-3xl animate-pulse" aria-hidden="true">🎓</span>
                </div>

              </div>

              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-6">
                Building your admissions strategy
              </h2>

              <p className="text-slate-500 dark:text-slate-400 mt-3 leading-7">
                EduBridgeAI is analyzing your
                academics, major, goals,
                financial situation and
                university fit.
              </p>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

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
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-700 to-purple-800 text-white p-8 md:p-12 shadow-2xl"
        >

          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />

          <div className="relative">

            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-sm font-bold backdrop-blur">

              <SparklesIcon className="w-5 h-5" />

              EduBridgeAI Admissions Intelligence

            </div>

            <div className="mt-7 max-w-4xl">

              <h1 className="text-4xl md:text-6xl font-black tracking-tight">

                Find universities that fit

                <span className="text-blue-200">
                  {" "}your future.
                </span>

              </h1>

              <p className="mt-5 text-lg md:text-xl text-blue-100 leading-8 max-w-3xl">

                A personalized university strategy
                built around your academic profile,
                intended major, goals, finances and
                competitiveness.

              </p>

            </div>

            <div className="flex flex-wrap gap-4 mt-8">

              <Button
                onClick={
                  generateRecommendations
                }
                disabled={generating}
                className="bg-white text-blue-700 hover:bg-blue-50 font-black px-7 py-6 rounded-2xl"
              >

                <SparklesIcon className="w-5 h-5 mr-2" />

                {report
                  ? "Regenerate Strategy"
                  : "Generate My Strategy"}

              </Button>

              {report && (
                <>

                  <Button
                    variant="secondary"
                    onClick={
                      copyReport
                    }
                    className="rounded-2xl px-6 py-6"
                  >

                    <ClipboardDocumentIcon className="w-5 h-5 mr-2" />

                    Copy

                  </Button>

                  <Button
                    variant="secondary"
                    onClick={
                      downloadPDF
                    }
                    className="rounded-2xl px-6 py-6"
                  >

                    <DocumentArrowDownIcon className="w-5 h-5 mr-2" />

                    Export PDF

                  </Button>

                </>
              )}

            </div>

          </div>

        </motion.section>

        {/* ==================================================
            PROFILE SNAPSHOT
        ================================================== */}

        <motion.section
          variants={
            containerVariants
          }
          initial="hidden"
          animate="visible"
          className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
        >

          <ProfileMetric
            label="Student"
            value={
              profile?.fullName ||
              "Your Profile"
            }
          />

          <ProfileMetric
            label="Major"
            value={
              profile?.major ||
              "Not specified"
            }
          />

          <ProfileMetric
            label="Academics"
            value={
              profile?.percentage !==
                undefined &&
              profile?.percentage !==
                null &&
              profile?.percentage !==
                ""
                ? `${profile.percentage}%`
                : "Not provided"
            }
          />

          <ProfileMetric
            label="SAT"
            value={
              profile?.sat ||
              "Not provided"
            }
          />

        </motion.section>

        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/30 px-4 py-2 font-semibold text-blue-700 dark:text-blue-300">
            ✨ AI-powered matching
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-800 px-4 py-2 font-semibold text-slate-600 dark:text-slate-300">
            ❤️ {savedUniversityIds.size} saved universities
          </span>
        </div>

        {/* ==================================================
            EMPTY STATE
        ================================================== */}

        {!report && (

          <motion.section
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            className="mt-8 rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-8 md:p-14"
          >

            <div className="max-w-3xl mx-auto text-center">

              <div className="mx-auto w-20 h-20 rounded-3xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">

                <AcademicCapIcon className="w-10 h-10 text-blue-600 dark:text-blue-400" />

              </div>

              <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white mt-7">
                Your personalized university strategy
              </h2>

              <p className="mt-4 text-slate-600 dark:text-slate-400 leading-8">
                EduBridgeAI will build a balanced
                Reach, Target and Safety university
                portfolio and explain why each university
                fits your specific profile.
              </p>

              <div className="grid md:grid-cols-3 gap-5 mt-10">

                <Feature
                  icon="🔥"
                  title="Reach"
                  text="Ambitious universities worth pursuing."
                />

                <Feature
                  icon="🎯"
                  title="Target"
                  text="Strong universities where your profile is competitive."
                />

                <Feature
                  icon="🛡️"
                  title="Safety"
                  text="More attainable options for application security."
                />

              </div>

              <Button
                onClick={
                  generateRecommendations
                }
                disabled={generating}
                className="mt-10 rounded-2xl px-10 py-6 text-lg font-black"
              >

                <SparklesIcon className="w-5 h-5 mr-2" />

                Generate AI Strategy

              </Button>

            </div>

          </motion.section>

        )}

        {/* ==================================================
            REPORT
        ================================================== */}

        {report && (

          <motion.div
            ref={reportRef}
            variants={
              containerVariants
            }
            initial="hidden"
            animate="visible"
            className="mt-8 space-y-8"
          >

            {/* OVERVIEW */}

            <motion.section
              variants={itemVariants}
              className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-8"
            >

              <div className="flex flex-col md:flex-row md:justify-between gap-6">

                <div>

                  <div className="flex items-center gap-3">

                    <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">

                      <LightBulbIcon className="w-7 h-7 text-blue-600 dark:text-blue-400" />

                    </div>

                    <div>

                      <p className="text-sm font-bold text-blue-600">
                        AI PROFILE ASSESSMENT
                      </p>

                      <h2 className="text-3xl font-black text-slate-900 dark:text-white">
                        Your Admissions Position
                      </h2>

                    </div>

                  </div>

                  <p className="mt-6 text-slate-600 dark:text-slate-300 leading-8 max-w-4xl">

                    {report.overallAssessment ||
                      "Your profile has been analyzed across academics, major alignment, competitiveness and university fit."}

                  </p>

                </div>

                {saved && (

                  <div className="flex items-center gap-2 text-green-600 font-bold whitespace-nowrap">

                    <CheckCircleIcon className="w-5 h-5" />

                    Saved

                  </div>

                )}

              </div>

              <div className="grid md:grid-cols-2 gap-6 mt-8">

                <InsightList
                  title="Strengths"
                  items={
                    report.strengths
                  }
                  icon="💪"
                />

                <InsightList
                  title="Areas to Improve"
                  items={
                    report.weaknesses
                  }
                  icon="📈"
                />

              </div>

              {report.competitiveness && (

                <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6">

                  <h3 className="font-black text-slate-900 dark:text-white">
                    Overall Competitiveness
                  </h3>

                  <p className="mt-3 text-slate-600 dark:text-slate-300 leading-7">
                    {report.competitiveness}
                  </p>

                </div>

              )}

            </motion.section>

            {/* UNIVERSITIES */}

            <UniversitySection
              title="Reach Universities"
              subtitle={
                CATEGORY_CONFIG
                  .reach
                  .description
              }
              universities={
                report.reach
              }
              category="reach"
              onSave={
                saveUniversity
              }
              savedUniversityIds={
                savedUniversityIds
              }
            />

            <UniversitySection
              title="Target Universities"
              subtitle={
                CATEGORY_CONFIG
                  .target
                  .description
              }
              universities={
                report.target
              }
              category="target"
              onSave={
                saveUniversity
              }
              savedUniversityIds={
                savedUniversityIds
              }
            />

            <UniversitySection
              title="Safety Universities"
              subtitle={
                CATEGORY_CONFIG
                  .safety
                  .description
              }
              universities={
                report.safety
              }
              category="safety"
              onSave={
                saveUniversity
              }
              savedUniversityIds={
                savedUniversityIds
              }
            />

            {/* BEST MATCH */}

            {report.bestMatch && (

              <motion.section
                variants={
                  itemVariants
                }
                className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white p-8 md:p-10 shadow-2xl"
              >

                <div className="absolute -right-20 -top-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />

                <div className="relative">

                  <div className="flex items-center gap-3">

                    <TrophyIcon className="w-10 h-10" />

                    <div>

                      <p className="text-sm font-bold text-orange-100 uppercase tracking-widest">
                        Best Overall Match
                      </p>

                      <h2 className="text-3xl md:text-4xl font-black">
                        {getUniversityName(report.bestMatch)}
                      </h2>

                    </div>

                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mt-7">

                    <div className="rounded-2xl bg-white/10 backdrop-blur p-5">

                      <p className="text-orange-100 text-sm">
                        Fit Score
                      </p>

                      <p className="text-4xl font-black mt-1">
                        {formatScore(
                          report.bestMatch
                            .fitScore
                        )}
                      </p>

                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur p-5">

                      <p className="text-orange-100 text-sm">
                        AI Estimated Chance
                      </p>

                      <p className="text-4xl font-black mt-1">
                        {formatChance(
                          report.bestMatch
                            .estimatedChance
                        )}
                      </p>

                    </div>

                  </div>

                  <div className="mt-7">

                    <h3 className="font-black text-xl">
                      Why EduBridgeAI selected it
                    </h3>

                    <ul className="mt-4 space-y-3">

                      {asArray(
                        report.bestMatch
                          .whyItIsBestFit
                      ).map(
                        (
                          reason,
                          index
                        ) => (

                          <li
                            key={index}
                            className="flex gap-3 text-orange-50 leading-7"
                          >

                            <CheckCircleIcon className="w-6 h-6 flex-shrink-0 mt-1" />

                            {reason}

                          </li>

                        )
                      )}

                    </ul>

                  </div>

                </div>

              </motion.section>

            )}

            {/* SCHOLARSHIPS */}

            <motion.section
              variants={
                itemVariants
              }
              className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-8"
            >

              <SectionHeading
                icon="💰"
                eyebrow="FINANCIAL STRATEGY"
                title="Scholarships & Funding"
                description="Funding opportunities selected from the EduBridgeAI scholarship reference dataset."
              />

              {asArray(
                report.scholarships
              ).length === 0 ? (

                <p className="mt-7 text-slate-500">
                  No scholarship matches were returned.
                </p>

              ) : (

                <div className="grid md:grid-cols-2 gap-5 mt-7">

                  {asArray(
                    report.scholarships
                  ).map(
                    (
                      scholarship,
                      index
                    ) => (

                      <motion.div
                        key={
                          scholarship.id ||
                          getScholarshipId(scholarship) ||
                          index
                        }
                        variants={
                          itemVariants
                        }
                        className="rounded-2xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition"
                      >

                        <div className="flex gap-4">

                          <div className="w-11 h-11 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-xl">
                            💰
                          </div>

                          <div className="flex-1 min-w-0">

                            <h3 className="font-black text-slate-900 dark:text-white">
                              {scholarship.name}
                            </h3>

                            <p className="text-sm text-green-600 font-bold mt-1">
                              {scholarship.awardAmount || scholarship.amount || "Not specified"}
                            </p>

                          </div>

                          <button
                            type="button"
                            onClick={() => saveScholarshipFromRecommendation(scholarship)}
                            className={`h-10 w-10 shrink-0 rounded-xl border transition-all ${
                              savedScholarshipIds.has(getScholarshipId(scholarship))
                                ? "border-blue-400/30 bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-300"
                                : "border-slate-200 bg-slate-50 text-slate-500 hover:text-blue-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                            aria-label={
                              savedScholarshipIds.has(getScholarshipId(scholarship))
                                ? "Remove saved scholarship"
                                : "Save scholarship"
                            }
                            title={
                              savedScholarshipIds.has(getScholarshipId(scholarship))
                                ? "Remove saved scholarship"
                                : "Save scholarship"
                            }
                          >
                            {savedScholarshipIds.has(getScholarshipId(scholarship)) ? "✓" : "🔖"}
                          </button>

                        </div>

                        <div className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">

                          <p>
                            <strong>Eligibility:</strong>{" "}
                            {scholarship.eligibility || "Not provided"}
                          </p>

                          <p>
                            <strong>Deadline:</strong>{" "}
                            {scholarship.deadline || "Not specified"}
                          </p>

                          <p>
                            <strong>Why it matches:</strong>{" "}
                            {scholarship.whyItMatches || scholarship.reason || "Recommended based on your profile."}
                          </p>

                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => saveScholarshipFromRecommendation(scholarship)}
                            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                              savedScholarshipIds.has(getScholarshipId(scholarship))
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-blue-900/20"
                            }`}
                          >
                            {savedScholarshipIds.has(getScholarshipId(scholarship))
                              ? "✓ Saved"
                              : "🔖 Save Scholarship"}
                          </button>

                          {scholarship.officialWebsite && (
                            <a
                              href={scholarship.officialWebsite}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 text-blue-600 font-bold text-sm hover:underline"
                            >
                              Official information
                              <ArrowTopRightOnSquareIcon className="w-4 h-4" />
                            </a>
                          )}
                        </div>

                      </motion.div>

                    )
                  )}

                </div>

              )}

            </motion.section>

            {/* ACTION PLAN */}

            <motion.section
              variants={
                itemVariants
              }
              className="rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-8"
            >

              <SectionHeading
                icon="🚀"
                eyebrow="PERSONALIZED ROADMAP"
                title="Your Next 8 Moves"
                description="The highest-value actions EduBridgeAI recommends for strengthening your application."
              />

              <div className="grid md:grid-cols-2 gap-5 mt-8">

                {asArray(
                  report.actionPlan
                ).map(
                  (
                    action,
                    index
                  ) => (

                    <motion.div
                      key={index}
                      variants={
                        itemVariants
                      }
                      className="flex gap-5 rounded-2xl bg-slate-50 dark:bg-slate-800 p-6"
                    >

                      <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black flex-shrink-0">

                        {
                          action.priority ||
                          index + 1
                        }

                      </div>

                      <div>

                        <div className="flex flex-wrap items-center gap-2">

                          <h3 className="font-black text-slate-900 dark:text-white">
                            {
                              action.title
                            }
                          </h3>

                          {action.category && (

                            <span className="text-xs font-bold rounded-full px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">

                              {
                                action.category
                              }

                            </span>

                          )}

                        </div>

                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-6">

                          {
                            action.description
                          }

                        </p>

                      </div>

                    </motion.div>

                  )
                )}

              </div>

            </motion.section>

            {/* DISCLAIMER */}

            <motion.div
              variants={
                itemVariants
              }
              className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 p-6"
            >

              <div className="flex gap-4">

                <ExclamationTriangleIcon className="w-6 h-6 text-amber-600 flex-shrink-0" />

                <div>

                  <h3 className="font-black text-amber-900 dark:text-amber-200">
                    Important: AI estimates are advisory
                  </h3>

                  <p className="text-sm text-amber-800 dark:text-amber-300 mt-2 leading-6">

                    Admission chances shown by EduBridgeAI
                    are estimates for planning purposes,
                    not predictions made by universities.
                    Admission decisions are holistic and
                    depend on factors that cannot be fully
                    modeled by an AI system.

                  </p>

                  <p className="text-sm text-amber-800 dark:text-amber-300 mt-2 leading-6">

                    Deadline dates shown as verified are
                    verified reference-cycle dates. They
                    are not automatically the deadline for
                    your future application cycle. Always
                    confirm your actual cycle on the official
                    admissions website before submitting.

                  </p>

                </div>

              </div>

            </motion.div>

          </motion.div>

        )}

      </main>

        </div>

      </div>

    </div>
  );
}

// ============================================================
// PROFILE METRIC
// ============================================================

function ProfileMetric({
  label,
  value,
}) {

  return (

    <motion.div
      variants={
        itemVariants
      }
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
    >

      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-lg font-black text-slate-900 dark:text-white truncate">
        {value}
      </p>

    </motion.div>

  );
}

// ============================================================
// FEATURE
// ============================================================

function Feature({
  icon,
  title,
  text,
}) {

  return (

    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-6 text-left">

      <div className="text-3xl">
        {icon}
      </div>

      <h3 className="font-black text-slate-900 dark:text-white mt-4">
        {title}
      </h3>

      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 leading-6">
        {text}
      </p>

    </div>

  );
}

// ============================================================
// UNIVERSITY SECTION
// ============================================================

function UniversitySection({
  title,
  subtitle,
  universities,
  category,
  onSave,
  savedUniversityIds,
}) {

  const config =
    CATEGORY_CONFIG[category] ||
    CATEGORY_CONFIG.target;

  const list =
    asArray(universities);

  return (

    <motion.section
      variants={
        itemVariants
      }
      className="rounded-[2rem] bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-6 md:p-8 shadow-xl"
    >

      <div className="mb-6">

        <div className="flex items-center gap-3">

          <span className="text-3xl">
            {config.icon}
          </span>

          <div>

            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              {title}
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-1">
              {subtitle}
            </p>

          </div>

        </div>

      </div>

      {list.length === 0 ? (

        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-slate-500">
          No universities were returned for this category.
        </div>

      ) : (

        <div className="grid lg:grid-cols-3 gap-6">

          {list
            .slice(0, 3)
            .map(
              (
                university,
                index
              ) => (

                <UniversityCard
                  key={
                    university.universityId ||
                    index
                  }
                  university={
                    university
                  }
                  category={
                    category
                  }
                  onSave={
                    onSave
                  }
                  isSaved={
                    savedUniversityIds.has(
                      getUniversityId(university)
                    )
                  }
                />

              )
            )}

        </div>

      )}

    </motion.section>

  );
}

// ============================================================
// SECTION HEADING
// ============================================================

function SectionHeading({
  icon,
  eyebrow,
  title,
  description,
}) {

  return (

    <div>

      <div className="flex items-center gap-3">

        <div className="text-3xl">
          {icon}
        </div>

        <div>

          <p className="text-xs font-black tracking-widest text-blue-600 uppercase">
            {eyebrow}
          </p>

          <h2 className="text-3xl font-black text-slate-900 dark:text-white">
            {title}
          </h2>

        </div>

      </div>

      <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-3xl">
        {description}
      </p>

    </div>

  );
}

// ============================================================
// INSIGHT LIST
// ============================================================

function InsightList({
  title,
  items,
  icon,
}) {

  const list =
    asArray(items);

  return (

    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 p-6">

      <h3 className="font-black text-slate-900 dark:text-white">
        {icon} {title}
      </h3>

      <ul className="mt-4 space-y-3">

        {list.length === 0 ? (

          <li className="text-sm text-slate-500">
            No specific items returned.
          </li>

        ) : (

          list.map(
            (
              item,
              index
            ) => (

              <li
                key={index}
                className="flex gap-3 text-sm text-slate-600 dark:text-slate-300 leading-6"
              >

                <span className="text-blue-500">
                  •
                </span>

                <span>
                  {item}
                </span>

              </li>

            )
          )

        )}

      </ul>

    </div>

  );
}

// ============================================================
// PDF TEXT
// ============================================================

function buildPDFText(
  report
) {

  let text =
    "EDUBRIDGEAI — PERSONALIZED UNIVERSITY STRATEGY\n\n";

  text +=
    "OVERALL ASSESSMENT\n";

  text +=
    `${report.overallAssessment || ""}\n\n`;

  text +=
    "STRENGTHS\n";

  asArray(
    report.strengths
  ).forEach(
    (item) => {
      text += `• ${item}\n`;
    }
  );

  text +=
    "\nAREAS TO IMPROVE\n";

  asArray(
    report.weaknesses
  ).forEach(
    (item) => {
      text += `• ${item}\n`;
    }
  );

  text +=
    "\nCOMPETITIVENESS\n";

  text +=
    `${report.competitiveness || ""}\n\n`;

  text +=
    "REACH UNIVERSITIES\n\n";

  addUniversitiesToPDF(
    report.reach,
    (value) => {
      text += value;
    }
  );

  text +=
    "\nTARGET UNIVERSITIES\n\n";

  addUniversitiesToPDF(
    report.target,
    (value) => {
      text += value;
    }
  );

  text +=
    "\nSAFETY UNIVERSITIES\n\n";

  addUniversitiesToPDF(
    report.safety,
    (value) => {
      text += value;
    }
  );

  text +=
    "\nSCHOLARSHIPS\n\n";

  asArray(
    report.scholarships
  ).forEach(
    (scholarship) => {

      text +=
        `${scholarship.name || ""}\n`;

      text +=
        `Award: ${scholarship.awardAmount || ""}\n`;

      text +=
        `Deadline: ${scholarship.deadline || ""}\n`;

      text +=
        `Website: ${scholarship.officialWebsite || ""}\n`;

      text +=
        `Why it matches: ${
          scholarship.whyItMatches ||
          ""
        }\n\n`;

    }
  );

  text +=
    "\nACTION PLAN\n\n";

  asArray(
    report.actionPlan
  ).forEach(
    (
      action,
      index
    ) => {

      text +=
        `${
          action.priority ||
          index + 1
        }. ${
          action.title ||
          ""
        }\n`;

      text +=
        `${
          action.description ||
          ""
        }\n\n`;

    }
  );

  if (report.bestMatch) {

    text +=
      "\nBEST OVERALL MATCH\n\n";

    text +=
      `${getUniversityName(report.bestMatch)}\n`;

    text +=
      `Fit Score: ${formatScore(
        report.bestMatch.fitScore
      )}\n`;

    text +=
      `Estimated Chance: ${formatChance(
        report.bestMatch.estimatedChance
      )}\n\n`;

    asArray(
      report.bestMatch
        .whyItIsBestFit
    ).forEach(
      (reason) => {

        text +=
          `• ${reason}\n`;

      }
    );

  }

  return text;
}

function addUniversitiesToPDF(
  universities,
  callback
) {

  asArray(
    universities
  ).forEach(
    (university) => {

      callback(
        `${getUniversityName(university)}\n`
      );

      callback(
        `Fit Score: ${formatScore(
          university.fitScore
        )}\n`
      );

      callback(
        `Estimated Chance: ${formatChance(
          university.estimatedChance
        )}\n`
      );

      callback(
        `Deadline: ${
          university.deadlineDate ||
          "Not yet officially published"
        }\n`
      );

      if (
        university.deadlineTime
      ) {

        callback(
          `Deadline Time: ${university.deadlineTime}\n`
        );

      }

      if (
        university.deadlineCycle
      ) {

        callback(
          `Reference Cycle: ${university.deadlineCycle}\n`
        );

      }

      callback(
        `Website: ${
          university.officialWebsite ||
          ""
        }\n\n`
      );

    }
  );
}
