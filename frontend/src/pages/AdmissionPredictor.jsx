import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { getProfile } from "../services/profileService";
import { getApplications } from "../services/applicationService";
import { getEssayHistory } from "../services/essayService";
import { getAnalytics } from "../services/admissionAnalyticsService";
import { createNotification } from "../services/notificationService";

import API_BASE_URL from "../config";

import { Button } from "@/components/ui/Button";
import LoadingSpinner from "../components/ui/LoadingSpinner";
import AILoader from "../components/ui/AILoader";
import Sidebar from "../components/sidebar/Sidebar";

/* =========================================================
   CONSTANTS
========================================================= */

const UNIVERSITIES = [
  {
    key: "MIT",
    name: "MIT",
    emoji: "🔬",
    tier: "Ultra Reach",
  },
  {
    key: "Harvard",
    name: "Harvard",
    emoji: "🎓",
    tier: "Ultra Reach",
  },
  {
    key: "Stanford",
    name: "Stanford",
    emoji: "🌲",
    tier: "Ultra Reach",
  },
  {
    key: "Princeton",
    name: "Princeton",
    emoji: "🏛️",
    tier: "Ultra Reach",
  },
  {
    key: "Cornell",
    name: "Cornell",
    emoji: "📚",
    tier: "Reach",
  },
  {
    key: "UIUC",
    name: "UIUC",
    emoji: "💻",
    tier: "Reach",
  },
  {
    key: "GeorgiaTech",
    name: "Georgia Tech",
    emoji: "⚙️",
    tier: "Reach",
  },
];

const DEFAULT_PREDICTION = {
  overallScore: 0,
  universities: {},
  strengths: [],
  weaknesses: [],
  missingActivities: [],
  roadmap: [],
  finalVerdict: "",
};

/* =========================================================
   HELPERS
========================================================= */

function clamp(value, min = 0, max = 100) {
  const number = Number(value);

  if (Number.isNaN(number)) return min;

  return Math.min(max, Math.max(min, number));
}

function normalizeScore(value, fallback = 0) {
  const number = Number(value);

  if (Number.isNaN(number)) return fallback;

  return clamp(number);
}

function getScoreLabel(score) {
  if (score >= 90) return "Exceptional";
  if (score >= 80) return "Highly Competitive";
  if (score >= 70) return "Competitive";
  if (score >= 55) return "Developing";
  return "Needs Improvement";
}

function getScoreDescription(score) {
  if (score >= 90) {
    return "Your current profile shows exceptional preparation. Continue building depth and protecting the quality of your strongest activities.";
  }

  if (score >= 80) {
    return "Your application is becoming highly competitive. Focus on differentiation, impact, and polishing the remaining weak areas.";
  }

  if (score >= 70) {
    return "You have several strong components. Strategic improvements to your academics, activities, essays, and application execution can strengthen your profile.";
  }

  if (score >= 55) {
    return "Your application has a foundation, but several areas should be strengthened before you apply to highly selective universities.";
  }

  return "There is significant room for improvement. Start with the fundamentals and build meaningful evidence of academic ability, initiative, leadership, and impact.";
}

function getScoreColor(score) {
  if (score >= 80) return "text-green-600 dark:text-green-400";
  if (score >= 60) return "text-blue-600 dark:text-blue-400";
  if (score >= 40) return "text-yellow-600 dark:text-yellow-400";

  return "text-red-600 dark:text-red-400";
}

function getChanceLabel(score) {
  if (score >= 80) {
    return {
      label: "Strong",
      description: "Strongest position among this list, but admission remains highly selective.",
      className:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    };
  }

  if (score >= 60) {
    return {
      label: "Competitive",
      description: "Your profile shows meaningful competitiveness.",
      className:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    };
  }

  if (score >= 40) {
    return {
      label: "Reach",
      description: "A meaningful possibility, but substantial competition remains.",
      className:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    };
  }

  return {
    label: "High Reach",
    description: "Your current profile needs strengthening for this level.",
    className:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };
}

function getTierClass(tier) {
  if (tier === "Ultra Reach") {
    return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
  }

  if (tier === "Reach") {
    return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
  }

  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}

function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getLatestResume(analytics) {
  if (!analytics?.resumes?.length) return null;

  return analytics.resumes[0];
}

function getLatestEssay(essays) {
  if (!essays?.length) return null;

  return essays[0];
}

function calculateFallbackScore(profile, essays, applications, analytics) {
  const sat = Number(profile?.sat || 0);

  let academicScore = 45;

  if (sat >= 1550) academicScore = 100;
  else if (sat >= 1500) academicScore = 92;
  else if (sat >= 1450) academicScore = 82;
  else if (sat >= 1400) academicScore = 72;
  else if (sat >= 1350) academicScore = 62;
  else if (sat >= 1300) academicScore = 52;

  const essayScore = normalizeScore(
    getLatestEssay(essays)?.overallScore || 0
  );

  const resumeRaw = Number(
    getLatestResume(analytics)?.resumeScore || 0
  );

  const resumeScore =
    resumeRaw <= 10 ? resumeRaw * 10 : clamp(resumeRaw);

  const applicationProgress =
    applications.length > 0
      ? clamp(
          applications.reduce(
            (sum, application) =>
              sum + Number(application.progress || 0),
            0
          ) / applications.length
        )
      : 0;

  const applicationActivity = Math.min(
    100,
    applications.length * 8
  );

  const essayActivity = Math.min(
    100,
    essays.length * 15
  );

  const score = Math.round(
    academicScore * 0.35 +
      resumeScore * 0.15 +
      essayScore * 0.2 +
      applicationProgress * 0.15 +
      applicationActivity * 0.075 +
      essayActivity * 0.075
  );

  return clamp(score);
}

/* =========================================================
   ADMISSION PREDICTOR PROFILE LOADER
========================================================= */

function AdmissionPredictorProfileLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = [
    "Loading your academic profile...",
    "Reviewing your SAT and academic performance...",
    "Checking your essay history...",
    "Analyzing your resume and activities...",
    "Reviewing your application progress...",
    "Preparing your admission intelligence...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <Sidebar />

      <div className="flex-1 ml-72 flex items-center justify-center px-6 py-10 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-2xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-8 shadow-2xl sm:p-10">

            {/* BACKGROUND GLOW */}
            <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative flex flex-col items-center text-center">

              {/* ADMISSION INTELLIGENCE ICON */}
              <div className="relative flex h-36 w-36 items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-600 border-r-indigo-500 animate-spin"
                  style={{ animationDuration: "1.6s" }}
                />

                <div
                  className="absolute inset-3 rounded-full border-4 border-transparent border-b-purple-600 border-l-blue-400 animate-spin"
                  style={{
                    animationDirection: "reverse",
                    animationDuration: "2.2s",
                  }}
                />

                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-blue-600/30">
                  <span className="text-4xl animate-pulse">🎯</span>
                </div>

                <span className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50 animate-pulse" />

                <span
                  className="absolute top-1/2 -right-1 h-3 w-3 -translate-y-1/2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50 animate-pulse"
                  style={{ animationDelay: "0.4s" }}
                />

                <span
                  className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-purple-500 shadow-lg shadow-purple-500/50 animate-pulse"
                  style={{ animationDelay: "0.8s" }}
                />
              </div>

              {/* LABEL */}
              <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
                  Admission Predictor
                </span>
              </div>

              {/* TITLE */}
              <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Preparing Your
                <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Admission Intelligence
                </span>
              </h2>

              {/* DESCRIPTION */}
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                EduBridgeAI is gathering your academic profile, essays,
                activities and application progress to prepare your
                personalized admission readiness analysis.
              </p>

              {/* CURRENT STATUS */}
              <div className="mt-8 min-h-[32px]">
                <p
                  key={messageIndex}
                  className="text-sm font-bold text-slate-700 dark:text-slate-300 animate-pulse"
                >
                  {messages[messageIndex]}
                </p>
              </div>

              {/* DATA SOURCES */}
              <div className="mt-7 grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ["🎓", "Profile"],
                  ["📝", "Essays"],
                  ["📄", "Activities"],
                  ["🚀", "Applications"],
                ].map(([icon, label]) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 dark:border-slate-800 dark:bg-slate-800/70"
                  >
                    <div className="text-xl">{icon}</div>
                    <p className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              {/* PROGRESS DOTS */}
              <div className="mt-7 flex items-center gap-2">
                {[0, 1, 2, 3, 4].map((dot) => (
                  <span
                    key={dot}
                    className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"
                    style={{ animationDelay: `${dot * 0.2}s` }}
                  />
                ))}
              </div>

              {/* FOOTER */}
              <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-800 px-5 py-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ✨ Your profile data is being prepared for a complete admission readiness assessment.
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function AdmissionPredictor() {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [profile, setProfile] = useState(null);

  const [predictionData, setPredictionData] = useState({
    analytics: null,
    essays: [],
    applications: [],
  });

  const [aiPrediction, setAiPrediction] = useState(null);

  const [showMethodology, setShowMethodology] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  /* =========================================================
     LOAD DATA
  ========================================================= */

  async function loadData() {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    try {
      const uid = auth.currentUser.uid;

      const [
        profileData,
        analytics,
        essays,
        applications,
      ] = await Promise.all([
        getProfile(uid),
        getAnalytics(uid),
        getEssayHistory(uid),
        getApplications(uid),
      ]);

      setProfile(profileData || null);

      setPredictionData({
        analytics: analytics || null,
        essays: Array.isArray(essays) ? essays : [],
        applications: Array.isArray(applications)
          ? applications
          : [],
      });
    } catch (error) {
      console.error(
        "❌ Failed to load admission predictor data:",
        error
      );

      toast.error(
        "Failed to load your admission profile."
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     AI PREDICTION
  ========================================================= */

  async function generatePrediction() {
    if (!profile) {
      toast.error(
        "Please complete your profile before generating a prediction."
      );

      return;
    }

    if (generating) return;

    setGenerating(true);
    setAiPrediction(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/admission-predictor`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            profile,

            essays:
              predictionData.essays || [],

            resumes:
              predictionData.analytics?.resumes || [],

            applications:
              predictionData.applications || [],
          }),
        }
      );

      if (!response.ok) {
        const errorData =
          await response.json().catch(() => null);

        throw new Error(
          errorData?.error ||
            "Admission prediction server error."
        );
      }

      const data = await response.json();

      const normalizedPrediction = {
        ...DEFAULT_PREDICTION,

        ...data,

        overallScore: clamp(
          Number(data?.overallScore || 0)
        ),

        universities:
          data?.universities || {},

        strengths: normalizeArray(
          data?.strengths
        ),

        weaknesses: normalizeArray(
          data?.weaknesses
        ),

        missingActivities: normalizeArray(
          data?.missingActivities
        ),

        roadmap: normalizeArray(
          data?.roadmap
        ),

        finalVerdict:
          data?.finalVerdict || "",
      };

      setAiPrediction(normalizedPrediction);

      if (auth.currentUser) {
        await addDoc(
          collection(
            db,
            "users",
            auth.currentUser.uid,
            "admissionPredictions"
          ),
          {
            profile,

            overallScore:
              normalizedPrediction.overallScore,

            universities:
              normalizedPrediction.universities,

            strengths:
              normalizedPrediction.strengths,

            weaknesses:
              normalizedPrediction.weaknesses,

            missingActivities:
              normalizedPrediction.missingActivities,

            roadmap:
              normalizedPrediction.roadmap,

            finalVerdict:
              normalizedPrediction.finalVerdict,

            predictionVersion: "4.0",

            createdAt:
              serverTimestamp(),
          }
        );

        // ======================================================
        // CREATE ADMISSION PREDICTOR NOTIFICATION
        // ======================================================

        try {
          await createNotification({
            uid: auth.currentUser.uid,

            title: "Admission Prediction Complete",

            description: `Your AI admission prediction is ready. Your application preparedness score is ${normalizedPrediction.overallScore}/100. View your detailed admission intelligence report.`,

            category: "Admission Predictor",

            priority: "info",

            link: "/admission-predictor",
          });

          console.log(
            "🔔 Admission prediction notification created successfully."
          );
        } catch (notificationError) {
          // Notification failure should NOT make
          // the successful prediction fail.

          console.error(
            "❌ Failed to create admission prediction notification:",
            notificationError
          );
        }
      }

      toast.success(
        "Admission prediction generated successfully!"
      );
    } catch (error) {
      console.error(
        "❌ Failed to generate admission prediction:",
        error
      );

      toast.error(
        error?.message ||
          "Failed to generate admission prediction."
      );
    } finally {
      setGenerating(false);
    }
  }

  /* =========================================================
     DERIVED DATA
  ========================================================= */

  const latestResume = useMemo(
    () =>
      getLatestResume(
        predictionData.analytics
      ),
    [predictionData.analytics]
  );

  const latestEssay = useMemo(
    () =>
      getLatestEssay(
        predictionData.essays
      ),
    [predictionData.essays]
  );

  const applicationStats = useMemo(() => {
    const applications =
      predictionData.applications || [];

    const total = applications.length;

    const submitted = applications.filter(
      (application) =>
        application.status === "Submitted" ||
        application.status === "Accepted"
    ).length;

    const accepted = applications.filter(
      (application) =>
        application.status === "Accepted"
    ).length;

    const inProgress = applications.filter(
      (application) =>
        application.status === "In Progress"
    ).length;

    const progress =
      total > 0
        ? Math.round(
            applications.reduce(
              (sum, application) =>
                sum +
                Number(
                  application.progress || 0
                ),
              0
            ) / total
          )
        : 0;

    return {
      total,
      submitted,
      accepted,
      inProgress,
      progress,
    };
  }, [predictionData.applications]);

  const resumeScore = useMemo(() => {
    const raw = Number(
      latestResume?.resumeScore || 0
    );

    return raw <= 10
      ? clamp(raw * 10)
      : clamp(raw);
  }, [latestResume]);

  const essayScore = useMemo(() => {
    return clamp(
      Number(
        latestEssay?.overallScore || 0
      )
    );
  }, [latestEssay]);

  const overallScore = useMemo(() => {
    if (
      aiPrediction?.overallScore !== undefined &&
      aiPrediction?.overallScore !== null
    ) {
      return clamp(
        aiPrediction.overallScore
      );
    }

    return calculateFallbackScore(
      profile,
      predictionData.essays,
      predictionData.applications,
      predictionData.analytics
    );
  }, [
    aiPrediction,
    profile,
    predictionData,
  ]);

  const scoreLabel =
    getScoreLabel(overallScore);

  const scoreDescription =
    getScoreDescription(overallScore);

  const profileCompleteness = useMemo(() => {
    if (!profile) return 0;

    const fields = [
      profile.fullName,
      profile.major,
      profile.school,
      profile.currentClass,
      profile.percentage,
      profile.sat,
      profile.dreamUniversity,
      profile.country,
    ];

    const completed =
      fields.filter(
        (field) =>
          field !== undefined &&
          field !== null &&
          String(field).trim() !== ""
      ).length;

    return Math.round(
      (completed / fields.length) * 100
    );
  }, [profile]);

  const readinessBreakdown = useMemo(
    () => [
      {
        key: "academics",
        label: "Academics & Testing",
        score: clamp(
          Number(profile?.sat || 0) >= 1550
            ? 100
            : Number(profile?.sat || 0) >= 1500
            ? 92
            : Number(profile?.sat || 0) >= 1450
            ? 82
            : Number(profile?.sat || 0) >= 1400
            ? 72
            : Number(profile?.sat || 0) >= 1300
            ? 58
            : 40
        ),
        icon: "📚",
      },

      {
        key: "resume",
        label: "Resume & Activities",
        score: resumeScore,
        icon: "📄",
      },

      {
        key: "essay",
        label: "Essays",
        score: essayScore,
        icon: "📝",
      },

      {
        key: "applications",
        label: "Application Execution",
        score: applicationStats.progress,
        icon: "🎓",
      },
    ],
    [
      profile,
      resumeScore,
      essayScore,
      applicationStats.progress,
    ]
  );

  const universityResults = useMemo(() => {
    return UNIVERSITIES.map(
      (university) => {
        const raw =
          aiPrediction?.universities?.[
            university.key
          ];

        const score = clamp(
          raw !== undefined &&
            raw !== null
            ? Number(raw)
            : Math.round(
                overallScore *
                  (university.key === "MIT" ||
                  university.key === "Harvard" ||
                  university.key === "Stanford" ||
                  university.key === "Princeton"
                    ? 0.65
                    : 0.85)
              )
        );

        return {
          ...university,
          score,
          chance: getChanceLabel(score),
        };
      }
    );
  }, [aiPrediction, overallScore]);

  const strongestArea = useMemo(() => {
    return [...readinessBreakdown].sort(
      (a, b) => b.score - a.score
    )[0];
  }, [readinessBreakdown]);

  const weakestArea = useMemo(() => {
    return [...readinessBreakdown].sort(
      (a, b) => a.score - b.score
    )[0];
  }, [readinessBreakdown]);

  /* =========================================================
     LOADING
  ========================================================= */

  if (loading) {
    return <AdmissionPredictorProfileLoader />;
  }

  /* =========================================================
     NO PROFILE
  ========================================================= */

  if (!profile) {
    return (
      <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
        <Sidebar />
        <div className="flex-1 ml-72 p-10">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-10 md:p-16 text-center">
            <div className="w-20 h-20 rounded-3xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-4xl mx-auto">
              👤
            </div>

            <p className="mt-7 text-sm font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Admission Intelligence
            </p>

            <h1 className="mt-2 text-3xl md:text-4xl font-black text-slate-900 dark:text-white">
              Complete Your Profile First
            </h1>

            <p className="max-w-2xl mx-auto mt-4 text-slate-600 dark:text-slate-400 leading-7">
              Your admission prediction needs academic,
              testing, university and application information
              before it can generate a meaningful evaluation.
            </p>
          </div>
        </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     MAIN UI
  ========================================================= */

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <Sidebar />
      <div className="flex-1 ml-72 p-10">
      <div className="max-w-7xl mx-auto">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-2xl mb-8">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 w-80 h-80 rounded-full bg-purple-300/10 blur-3xl" />

          <div className="relative p-7 md:p-10">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-10">

              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-blue-100 text-sm font-bold">
                  <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                  AI Admission Intelligence
                </span>

                <h1 className="mt-5 text-4xl md:text-5xl font-black tracking-tight">
                  Admission Predictor
                </h1>

                <p className="mt-4 text-blue-100 text-base md:text-lg leading-7 max-w-2xl">
                  Understand how competitive your current
                  profile is, identify your biggest gaps, and
                  turn AI insights into a concrete application
                  strategy.
                </p>

                <div className="flex flex-wrap gap-3 mt-7">
                  <HeroBadge
                    icon="🎯"
                    text={`${overallScore}/100 readiness`}
                  />

                  <HeroBadge
                    icon="🎓"
                    text={`${applicationStats.total} applications`}
                  />

                  <HeroBadge
                    icon="📄"
                    text={`${resumeScore}/100 resume`}
                  />

                  <HeroBadge
                    icon="📝"
                    text={`${essayScore}/100 essay`}
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row xl:flex-col gap-3 xl:min-w-[240px]">
                <Button
                  onClick={generatePrediction}
                  loading={generating}
                  className="w-full px-7 py-4 rounded-xl bg-white !text-blue-700 hover:bg-blue-50 shadow-xl font-black"
                >
                  🚀 Predict My Chances
                </Button>

                <button
                  type="button"
                  onClick={() =>
                    setShowMethodology(
                      !showMethodology
                    )
                  }
                  className="w-full px-6 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold hover:bg-white/15 transition"
                >
                  {showMethodology
                    ? "Hide methodology"
                    : "How is this calculated?"}
                </button>
              </div>

            </div>

            {showMethodology && (
              <div className="relative mt-8 p-5 rounded-2xl bg-black/10 border border-white/10">
                <p className="text-sm font-black uppercase tracking-wider text-blue-100">
                  Important
                </p>

                <p className="mt-2 text-sm md:text-base text-white/90 leading-7">
                  EduBridgeAI's score is an AI-assisted
                  evaluation of your current profile. It is
                  not an official admissions probability and
                  cannot account for every factor considered by
                  a university. Use it to identify priorities,
                  not as a guarantee of admission.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* =====================================================
            QUICK INTELLIGENCE
        ===================================================== */}

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 mb-8">

          <IntelligenceCard
            icon="🎯"
            title="Readiness"
            value={`${overallScore}%`}
            subtitle={scoreLabel}
            color="blue"
          />

          <IntelligenceCard
            icon="📄"
            title="Resume"
            value={`${resumeScore}%`}
            subtitle={
              resumeScore >= 80
                ? "Strong"
                : "Needs attention"
            }
            color="green"
          />

          <IntelligenceCard
            icon="📝"
            title="Essay"
            value={`${essayScore}%`}
            subtitle={
              essayScore >= 80
                ? "Strong"
                : "Needs attention"
            }
            color="purple"
          />

          <IntelligenceCard
            icon="🎓"
            title="Applications"
            value={`${applicationStats.submitted}/${applicationStats.total}`}
            subtitle="Submitted"
            color="orange"
          />

        </section>

        {/* =====================================================
            PROFILE SNAPSHOT
        ===================================================== */}

        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-8 mb-8">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-7">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-2xl">
                👤
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                  Profile Snapshot
                </p>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {profile.fullName || "Your Profile"}
                </h2>
              </div>
            </div>

            <div className="min-w-[210px]">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  Profile completeness
                </span>

                <b className="text-blue-600 dark:text-blue-400">
                  {profileCompleteness}%
                </b>
              </div>

              <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all"
                  style={{
                    width: `${profileCompleteness}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">

            <ProfileItem
              label="Intended Major"
              value={profile.major}
              icon="💻"
            />

            <ProfileItem
              label="Dream University"
              value={profile.dreamUniversity}
              icon="🏛️"
            />

            <ProfileItem
              label="SAT"
              value={
                profile.sat
                  ? String(profile.sat)
                  : "Not provided"
              }
              icon="📊"
            />

            <ProfileItem
              label="Academic Score"
              value={
                profile.percentage
                  ? `${profile.percentage}%`
                  : "Not provided"
              }
              icon="📚"
            />

          </div>
        </section>

        {/* =====================================================
            GENERATING STATE
        ===================================================== */}

        {generating && (
          <div className="mb-8">
            <AILoader
              title="Analyzing Your Admission Profile..."
              subtitle="Reviewing academics, testing, essays, activities, resume history, applications and university fit..."
            />
          </div>
        )}

        {/* =====================================================
            PRE-GENERATION STATE
        ===================================================== */}

        {!aiPrediction && !generating && (
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-10 md:p-16 text-center mb-8">

            <div className="w-20 h-20 rounded-3xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-4xl mx-auto">
              🎯
            </div>

            <p className="mt-7 text-sm font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Ready when you are
            </p>

            <h2 className="mt-2 text-3xl md:text-4xl font-black text-slate-900 dark:text-white">
              See Your Admission Intelligence
            </h2>

            <p className="max-w-3xl mx-auto mt-5 text-lg text-slate-600 dark:text-slate-400 leading-8">
              EduBridgeAI will analyze your current profile,
              essays, resume history, applications and
              academic preparation to create a personalized
              evaluation and improvement roadmap.
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto mt-8">
              <MiniFeature icon="📚" text="Academics" />
              <MiniFeature icon="📄" text="Resume" />
              <MiniFeature icon="📝" text="Essays" />
              <MiniFeature icon="🎓" text="Applications" />
            </div>

            <button
              onClick={generatePrediction}
              className="mt-9 px-8 py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-lg shadow-lg hover:-translate-y-0.5 transition"
            >
              🚀 Start AI Evaluation
            </button>

          </section>
        )}

        {/* =====================================================
            RESULTS
        ===================================================== */}

        {aiPrediction && !generating && (
          <>
            {/* SCORE HERO */}

            <section className="grid lg:grid-cols-3 gap-7 mb-8">

              <div className="lg:col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8">

                <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                      Overall Score
                    </p>

                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                      Competitiveness
                    </h2>
                  </div>

                  <span className="px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-black">
                    AI
                  </span>
                </div>

                <div className="flex justify-center my-8">
                  <ScoreRing score={overallScore} />
                </div>

                <div className="text-center">
                  <p
                    className={`text-2xl font-black ${getScoreColor(
                      overallScore
                    )}`}
                  >
                    {scoreLabel}
                  </p>

                  <p className="mt-3 text-sm md:text-base text-slate-600 dark:text-slate-400 leading-7">
                    {scoreDescription}
                  </p>
                </div>

              </div>

              {/* BREAKDOWN */}

              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8">

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-7">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                      Intelligence Breakdown
                    </p>

                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                      Where Your Profile Stands
                    </h2>
                  </div>

                  <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-600 dark:text-slate-300">
                    Strongest: {strongestArea.label}
                  </div>
                </div>

                <div className="space-y-6">
                  {readinessBreakdown.map(
                    (item) => (
                      <BreakdownRow
                        key={item.key}
                        item={item}
                      />
                    )
                  )}
                </div>

                <div className="mt-7 p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                  <div className="flex gap-3">
                    <span className="text-xl">
                      💡
                    </span>

                    <div>
                      <p className="font-black text-blue-700 dark:text-blue-400">
                        Highest-impact improvement
                      </p>

                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 leading-6">
                        Your weakest current area is{" "}
                        <b>
                          {weakestArea.label}
                        </b>
                        . Improving this area can
                        strengthen the overall profile more
                        effectively than making small changes
                        everywhere.
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </section>

            {/* UNIVERSITY CHANCES */}

            <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8 mb-8">

              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-8">

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    University Intelligence
                  </p>

                  <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
                    🎓 Estimated Admission Chances
                  </h2>

                  <p className="mt-2 text-slate-500 dark:text-slate-400">
                    AI estimates based on your current profile.
                  </p>
                </div>

                <span className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-xs md:text-sm font-bold text-amber-700 dark:text-amber-300">
                  Estimates, not guarantees
                </span>

              </div>

              <div className="grid lg:grid-cols-2 gap-5">

                {universityResults.map(
                  (university) => (
                    <UniversityChanceCard
                      key={university.key}
                      university={university}
                    />
                  )
                )}

              </div>

              <div className="mt-7 p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">

                <div className="flex gap-3">
                  <span className="text-xl">
                    ⚠️
                  </span>

                  <p className="text-sm text-amber-800 dark:text-amber-300 leading-6">
                    These are AI-generated competitiveness
                    estimates, not actual admission probabilities.
                    Highly selective universities can reject
                    applicants with exceptional academic profiles,
                    and institutional priorities can change from
                    year to year.
                  </p>
                </div>

              </div>

            </section>

            {/* STRENGTHS / WEAKNESSES */}

            <section className="grid lg:grid-cols-2 gap-7 mb-8">

              <InsightList
                title="Your Competitive Advantages"
                subtitle="Signals that are currently helping your profile."
                icon="💪"
                tone="green"
                items={
                  aiPrediction.strengths
                }
                emptyText="No specific strengths were returned. Generate a fresh prediction after adding more profile information."
              />

              <InsightList
                title="Priority Areas to Improve"
                subtitle="The areas most worth addressing next."
                icon="⚠️"
                tone="red"
                items={
                  aiPrediction.weaknesses
                }
                emptyText="No specific weaknesses were returned."
              />

            </section>

            {/* MISSING ACTIVITIES */}

            <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8 mb-8">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-7">

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-2xl">
                    🎯
                  </div>

                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-600 dark:text-orange-400">
                      Profile Expansion
                    </p>

                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-1">
                      Missing Opportunities
                    </h2>

                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                      Potential areas that could strengthen your profile.
                    </p>
                  </div>
                </div>

                <span className="pill-orange">
                  {aiPrediction.missingActivities?.length || 0} opportunities
                </span>

              </div>

              {aiPrediction.missingActivities?.length ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {aiPrediction.missingActivities.map(
                    (item, index) => (
                      <div
                        key={index}
                        className="p-5 rounded-2xl bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 hover:-translate-y-0.5 transition"
                      >
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-lg bg-orange-100 dark:bg-orange-900/40 flex items-center justify-center shrink-0">
                            🎯
                          </div>

                          <p className="text-sm md:text-base leading-7 text-slate-700 dark:text-slate-300">
                            {item}
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <EmptyInline
                  icon="✨"
                  text="No missing opportunities were returned by the AI evaluation."
                />
              )}

            </section>

            {/* ROADMAP */}

            <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8 mb-8">

              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-2xl">
                  🚀
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    Execution Plan
                  </p>

                  <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-1">
                    Your Improvement Roadmap
                  </h2>

                  <p className="text-slate-500 dark:text-slate-400 mt-1">
                    Turn the prediction into measurable action.
                  </p>
                </div>
              </div>

              {aiPrediction.roadmap?.length ? (
                <div className="relative">

                  <div className="absolute left-6 top-6 bottom-6 w-px bg-slate-200 dark:bg-slate-700 hidden md:block" />

                  <div className="space-y-5">
                    {aiPrediction.roadmap.map(
                      (step, index) => (
                        <div
                          key={index}
                          className="relative flex gap-4 md:gap-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                        >

                          <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-black shadow-lg">
                            {index + 1}
                          </div>

                          <div className="flex-1 pt-1">
                            <p className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                              Step {index + 1}
                            </p>

                            <p className="mt-2 text-slate-700 dark:text-slate-300 leading-7">
                              {step}
                            </p>
                          </div>

                        </div>
                      )
                    )}
                  </div>

                </div>
              ) : (
                <EmptyInline
                  icon="🗺️"
                  text="No roadmap was returned. Generate a new prediction to create an action plan."
                />
              )}

            </section>

            {/* FINAL VERDICT */}

            <section className="relative overflow-hidden bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/20 border border-green-200 dark:border-green-800 rounded-3xl shadow-xl p-7 md:p-9 mb-8">

              <div className="absolute -right-16 -top-16 w-48 h-48 rounded-full bg-green-300/10 blur-3xl" />

              <div className="relative">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/40 flex items-center justify-center text-2xl">
                    ⭐
                  </div>

                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.16em] text-green-600 dark:text-green-400">
                      AI Assessment
                    </p>

                    <h2 className="text-2xl md:text-3xl font-black text-green-700 dark:text-green-400 mt-1">
                      Final Verdict
                    </h2>
                  </div>
                </div>

                <p className="text-slate-700 dark:text-slate-300 leading-8 whitespace-pre-wrap">
                  {aiPrediction.finalVerdict ||
                    "No final verdict was returned by the prediction model."}
                </p>
              </div>

            </section>

            {/* RECOMMENDATION */}

            <section className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-3xl p-7 md:p-8 mb-8">

              <div className="flex items-center gap-4 mb-5">
                <div className="w-11 h-11 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-xl">
                  💡
                </div>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    EduBridgeAI
                  </p>

                  <h2 className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
                    Strategic Recommendation
                  </h2>
                </div>
              </div>

              <p className="text-slate-700 dark:text-slate-300 leading-8">
                Treat this prediction as a decision-support
                tool rather than a promise of admission. The
                highest-value strategy is to build meaningful
                achievements, demonstrate measurable impact,
                strengthen your essays and resume, maintain a
                balanced university list, and execute each
                application carefully.
              </p>

            </section>

            {/* ACTION BAR */}

            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 md:p-7 mb-8">

              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    Keep Improving
                  </p>

                  <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">
                    Your profile is a moving target.
                  </h2>

                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    Generate another prediction after making meaningful changes.
                  </p>
                </div>

                <button
                  onClick={generatePrediction}
                  disabled={generating}
                  className="px-7 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-black shadow-lg transition"
                >
                  🔄 Generate Updated Prediction
                </button>

              </div>

            </section>
          </>
        )}

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer className="text-center pb-4 pt-2">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            EduBridgeAI • Your admission journey, measured and improved.
          </p>

          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
            AI-generated insights are informational and are
            not guarantees of admission.
          </p>
        </footer>

      </div>
      </div>

      {/* =====================================================
          COMPONENT STYLES
      ===================================================== */}

      <style>{`
        .pill-orange {
          display: inline-flex;
          align-items: center;
          padding: 0.5rem 0.75rem;
          border-radius: 9999px;
          background: rgb(255 247 237);
          color: rgb(194 65 12);
          font-size: 0.75rem;
          font-weight: 800;
        }

        .dark .pill-orange {
          background: rgb(67 20 7);
          color: rgb(251 146 60);
        }
      `}</style>
    </div>
  );
}

/* =========================================================
   HERO BADGE
========================================================= */

function HeroBadge({ icon, text }) {
  return (
    <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/10 text-sm font-bold">
      <span>{icon}</span>
      {text}
    </span>
  );
}

/* =========================================================
   INTELLIGENCE CARD
========================================================= */

function IntelligenceCard({
  icon,
  title,
  value,
  subtitle,
  color = "blue",
}) {
  const colors = {
    blue: {
      bg: "bg-blue-100 dark:bg-blue-900/30",
      text: "text-blue-600 dark:text-blue-400",
    },

    green: {
      bg: "bg-green-100 dark:bg-green-900/30",
      text: "text-green-600 dark:text-green-400",
    },

    purple: {
      bg: "bg-purple-100 dark:bg-purple-900/30",
      text: "text-purple-600 dark:text-purple-400",
    },

    orange: {
      bg: "bg-orange-100 dark:bg-orange-900/30",
      text: "text-orange-600 dark:text-orange-400",
    },
  };

  const theme = colors[color] || colors.blue;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md p-5 hover:-translate-y-0.5 hover:shadow-xl transition">

      <div className="flex items-center justify-between">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${theme.bg}`}
        >
          {icon}
        </div>

        <span
          className={`text-xs font-black uppercase tracking-wider ${theme.text}`}
        >
          {title}
        </span>
      </div>

      <p className="mt-5 text-3xl md:text-4xl font-black text-slate-900 dark:text-white">
        {value}
      </p>

      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>

    </div>
  );
}

/* =========================================================
   PROFILE ITEM
========================================================= */

function ProfileItem({ label, value, icon }) {
  return (
    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">

      <div className="flex items-center gap-2">
        <span>{icon}</span>

        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>

      <p className="mt-2 font-bold text-slate-900 dark:text-white truncate">
        {value || "Not provided"}
      </p>

    </div>
  );
}

/* =========================================================
   MINI FEATURE
========================================================= */

function MiniFeature({ icon, text }) {
  return (
    <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <span>{icon}</span>

      <span className="font-bold text-slate-700 dark:text-slate-300">
        {text}
      </span>
    </div>
  );
}

/* =========================================================
   SCORE RING
========================================================= */

function ScoreRing({ score }) {
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference -
    (circumference * score) / 100;

  const ringColor =
    score >= 80
      ? "text-green-500"
      : score >= 60
      ? "text-blue-500"
      : score >= 40
      ? "text-yellow-500"
      : "text-red-500";

  return (
    <div className="relative w-56 h-56">

      <svg
        viewBox="0 0 220 220"
        className="w-full h-full -rotate-90"
      >
        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
          className="text-slate-200 dark:text-slate-700"
        />

        <circle
          cx="110"
          cy="110"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${ringColor} transition-all duration-1000`}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-6xl font-black ${getScoreColor(
            score
          )}`}
        >
          {score}
        </span>

        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          out of 100
        </span>
      </div>

    </div>
  );
}

/* =========================================================
   BREAKDOWN ROW
========================================================= */

function BreakdownRow({ item }) {
  return (
    <div>

      <div className="flex items-center justify-between gap-4 mb-2">

        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            {item.icon}
          </div>

          <span className="font-bold text-slate-700 dark:text-slate-300 truncate">
            {item.label}
          </span>
        </div>

        <span
          className={`font-black ${getScoreColor(
            item.score
          )}`}
        >
          {item.score}%
        </span>

      </div>

      <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">

        <div
          className={`h-full rounded-full transition-all duration-700 ${
            item.score >= 80
              ? "bg-green-500"
              : item.score >= 60
              ? "bg-blue-500"
              : item.score >= 40
              ? "bg-yellow-500"
              : "bg-red-500"
          }`}
          style={{
            width: `${item.score}%`,
          }}
        />

      </div>

    </div>
  );
}

/* =========================================================
   UNIVERSITY CARD
========================================================= */

function UniversityChanceCard({
  university,
}) {
  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:shadow-lg hover:-translate-y-0.5 transition">

      <div className="flex items-start justify-between gap-4">

        <div className="flex gap-3 min-w-0">

          <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xl shrink-0">
            {university.emoji}
          </div>

          <div className="min-w-0">
            <h3 className="font-black text-slate-900 dark:text-white truncate">
              {university.name}
            </h3>

            <span
              className={`inline-flex mt-1 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wide ${getTierClass(
                university.tier
              )}`}
            >
              {university.tier}
            </span>
          </div>

        </div>

        <div className="text-right shrink-0">
          <p className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {university.score}%
          </p>

          <span
            className={`inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-black ${university.chance.className}`}
          >
            {university.chance.label}
          </span>
        </div>

      </div>

      <div className="mt-5 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">

        <div
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700"
          style={{
            width: `${university.score}%`,
          }}
        />

      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-slate-400">
        {university.chance.description}
      </p>

    </div>
  );
}

/* =========================================================
   INSIGHT LIST
========================================================= */

function InsightList({
  title,
  subtitle,
  icon,
  tone,
  items,
  emptyText,
}) {
  const themes = {
    green: {
      icon: "bg-green-100 dark:bg-green-900/30",
      title: "text-green-700 dark:text-green-400",
      item: "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800",
      bullet: "text-green-600 dark:text-green-400",
    },

    red: {
      icon: "bg-red-100 dark:bg-red-900/30",
      title: "text-red-600 dark:text-red-400",
      item: "bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800",
      bullet: "text-red-600 dark:text-red-400",
    },
  };

  const theme =
    themes[tone] || themes.green;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-7 md:p-8">

      <div className="flex items-center gap-4 mb-6">

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${theme.icon}`}
        >
          {icon}
        </div>

        <div>
          <h2
            className={`text-2xl font-black ${theme.title}`}
          >
            {title}
          </h2>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

      </div>

      {items?.length ? (
        <div className="space-y-3">
          {items.map(
            (item, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border ${theme.item}`}
              >
                <div className="flex gap-3">
                  <span
                    className={`font-black ${theme.bullet}`}
                  >
                    {tone === "green"
                      ? "✓"
                      : "!"}
                  </span>

                  <p className="text-sm md:text-base text-slate-700 dark:text-slate-300 leading-7">
                    {item}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      ) : (
        <EmptyInline
          icon="✨"
          text={emptyText}
        />
      )}

    </div>
  );
}

/* =========================================================
   EMPTY INLINE
========================================================= */

function EmptyInline({ icon, text }) {
  return (
    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-300 dark:border-slate-700 text-center">
      <div className="text-3xl">
        {icon}
      </div>

      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400 leading-6">
        {text}
      </p>
    </div>
  );
}
