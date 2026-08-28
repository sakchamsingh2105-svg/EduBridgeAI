import { useEffect } from "react";
import { auth, db } from "../../firebase";

import {
  collection,
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import {
  getNotificationSettings,
} from "../../services/notificationSettingsService";

import RecommendationCard from "../ui/RecommendationCard";
import { SparklesIcon } from "@heroicons/react/24/solid";

// ============================================================
// DASHBOARD AI RECOMMENDATIONS
//
// Responsibilities:
// - Generate personalized dashboard recommendations
// - Respect the AI Suggestions notification setting
// - Create Firestore notifications
// - GUARANTEE one notification per recommendation
// - Safe with React Strict Mode
// - Safe if Dashboard renders multiple times
// - Keep recommendation UI independent from notification errors
// ============================================================

export default function DashboardRecommendations({
  dashboard,
}) {
  // ============================================================
  // RECOMMENDATIONS
  // ============================================================

  const recommendations = [];

  // ------------------------------------------------------------
  // ESSAYS
  // ------------------------------------------------------------

  if (dashboard.totalEssays < 3) {
    recommendations.push({
      priority: "High",
      title: "Write More Essays",
      icon: "📝",
      text:
        "Write another Common App essay. Students with multiple polished essays generally submit much stronger applications.",
      actionRoute: "/essay-reviewer",
      actionLabel: "Review Essay",
    });
  }

  // ------------------------------------------------------------
  // RESUME
  // ------------------------------------------------------------

  if (dashboard.totalResumeReviews < 2) {
    recommendations.push({
      priority: "High",
      title: "Improve Your Resume",
      icon: "📄",
      text:
        "Upload your resume again after implementing the AI suggestions to maximize ATS compatibility.",
      actionRoute: "/resume",
      actionLabel: "Analyze Resume",
    });
  }

  // ------------------------------------------------------------
  // APPLICATIONS
  // ------------------------------------------------------------

  if (dashboard.pendingApplications > 0) {
    recommendations.push({
      priority: "Medium",
      title: "Submit Applications",
      icon: "🚀",
      text: `You still have ${dashboard.pendingApplications} application(s) waiting to be submitted.`,
      actionRoute: "/application-tracker",
      actionLabel: "View Applications",
    });
  }

  // ------------------------------------------------------------
  // SAT
  // ------------------------------------------------------------

  if (
    (Number(dashboard.profile?.sat) || 0) <
    1500
  ) {
    recommendations.push({
      priority: "Medium",
      title: "Increase SAT Score",
      icon: "🎯",
      text:
        "Improving your SAT score could significantly improve your chances at highly selective universities.",
      actionRoute: "/action-plan",
      actionLabel: "Improve SAT",
    });
  }

  // ------------------------------------------------------------
  // UNIVERSITY APPLICATION COUNT
  // ------------------------------------------------------------

  if (
    dashboard.totalApplications <
    8
  ) {
    recommendations.push({
      priority: "Medium",
      title: "Apply to More Universities",
      icon: "🏛",
      text:
        "Consider adding more target and safety schools to maximize admission probability.",
      actionRoute:
        "/college-recommendation",
      actionLabel: "Find Universities",
    });
  }

  // ------------------------------------------------------------
  // INTERVIEWS
  // ------------------------------------------------------------

  if (
    dashboard.totalInterviews <
    2
  ) {
    recommendations.push({
      priority: "Low",
      title: "Practice Interviews",
      icon: "🎤",
      text:
        "Complete more AI mock interviews to become confident before real admission interviews.",
      actionRoute:
        "/interview-coach",
      actionLabel:
        "Practice Interview",
    });
  }

  // ============================================================
  // CREATE AI SUGGESTION NOTIFICATIONS
  // ============================================================

  useEffect(() => {
    if (!dashboard) {
      return;
    }

    createRecommendationNotifications(
      recommendations
    );

    // recommendations is intentionally excluded because it is
    // recreated on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dashboard]);

  // ============================================================
  // UI
  // ============================================================

  return (
    <section>
      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
        <div>
          <div className="flex items-center gap-3">
            <SparklesIcon className="w-8 h-8 text-blue-600" />

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              AI Recommendations
            </h2>
          </div>

          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Personalized insights generated using your admission profile.
          </p>
        </div>

        <div className="rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-white font-semibold shadow-lg">
          Updated Today
        </div>
      </div>

      {/* ======================================================
          RECOMMENDATIONS
      ====================================================== */}

      {recommendations.length === 0 ? (
        <div className="rounded-3xl bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-10 text-center text-white shadow-xl">
          <div className="text-7xl mb-6">
            🎉
          </div>

          <h3 className="text-4xl font-bold">
            You're Doing Amazing!
          </h3>

          <p className="mt-5 text-green-100 text-lg max-w-3xl mx-auto">
            Your profile looks excellent. Keep refining your essays,
            preparing for interviews and submitting applications.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {recommendations.map(
            (item, index) => (
              <RecommendationCard
                key={`${item.title}-${index}`}
                {...item}
              />
            )
          )}
        </div>
      )}
    </section>
  );
}

// ============================================================
// CREATE AI SUGGESTION NOTIFICATIONS
// ============================================================

async function createRecommendationNotifications(
  recommendations
) {
  try {
    // ----------------------------------------------------------
    // AUTHENTICATION
    // ----------------------------------------------------------

    const user = auth.currentUser;

    if (!user) {
      return;
    }

    // ----------------------------------------------------------
    // NO RECOMMENDATIONS
    // ----------------------------------------------------------

    if (
      !Array.isArray(recommendations) ||
      recommendations.length === 0
    ) {
      return;
    }

    // ----------------------------------------------------------
    // LOAD NOTIFICATION SETTINGS
    // ----------------------------------------------------------

    const settings =
      await getNotificationSettings(
        user.uid
      );

    // ----------------------------------------------------------
    // AI SUGGESTIONS DISABLED
    // ----------------------------------------------------------

    if (
      settings?.aiSuggestions === false
    ) {
      return;
    }

    // ----------------------------------------------------------
    // NOTIFICATION COLLECTION
    // ----------------------------------------------------------

    const notificationsRef =
      collection(
        db,
        "users",
        user.uid,
        "notifications"
      );

    // ----------------------------------------------------------
    // PROCESS EACH RECOMMENDATION
    // ----------------------------------------------------------

    for (
      const recommendation of recommendations
    ) {
      try {
        if (
          !recommendation?.title
        ) {
          continue;
        }

        // ------------------------------------------------------
        // CREATE A PERMANENT UNIQUE ID
        //
        // Example:
        //
        // ai-submit-applications
        // ai-apply-to-more-universities
        //
        // This is the IMPORTANT FIX.
        // ------------------------------------------------------

        const recommendationKey =
          createRecommendationKey(
            recommendation.title
          );

        const notificationId =
          `ai-${recommendationKey}`;

        const notificationRef =
          doc(
            notificationsRef,
            notificationId
          );

        // ------------------------------------------------------
        // CREATE / UPDATE THE SAME DOCUMENT
        //
        // setDoc() with a deterministic ID means:
        //
        // First dashboard load:
        //   creates the notification
        //
        // Second dashboard load:
        //   uses the SAME document
        //
        // React Strict Mode:
        //   uses the SAME document
        //
        // Multiple renders:
        //   uses the SAME document
        //
        // Therefore duplicates cannot be created.
        // ------------------------------------------------------

        await setDoc(
          notificationRef,
          {
            title:
              recommendation.title,

            description:
              recommendation.text,

            category:
              "AI Suggestions",

            icon:
              recommendation.icon ||
              "✨",

            color:
              getNotificationColor(
                recommendation.priority
              ),

            priority:
              getNotificationPriority(
                recommendation.priority
              ),

            link:
              recommendation.actionRoute ||
              "/dashboard",

            recommendationKey,

            recommendationPriority:
              recommendation.priority ||
              "Low",

            // IMPORTANT:
            // We do NOT reset read to false here.
            //
            // If the user has already read the notification,
            // refreshing the dashboard should NOT make it unread.
            //

            createdAt:
              serverTimestamp(),
          },
          {
            merge: true,
          }
        );

        console.log(
          `✅ AI recommendation notification synchronized: ${recommendation.title}`
        );
      } catch (
        recommendationError
      ) {
        // ------------------------------------------------------
        // A NOTIFICATION FAILURE SHOULD NEVER BREAK
        // THE DASHBOARD RECOMMENDATIONS UI.
        // ------------------------------------------------------

        console.error(
          `AI recommendation notification error for "${recommendation?.title}":`,
          recommendationError
        );
      }
    }
  } catch (error) {
    // ----------------------------------------------------------
    // GLOBAL NOTIFICATION ERROR
    // ----------------------------------------------------------

    console.error(
      "AI recommendation notification system error:",
      error
    );
  }
}

// ============================================================
// CREATE STABLE RECOMMENDATION KEY
// ============================================================

function createRecommendationKey(
  title
) {
  return String(title)
    .toLowerCase()
    .trim()
    .replace(
      /[^a-z0-9]+/g,
      "-"
    )
    .replace(
      /^-+|-+$/g,
      ""
    );
}

// ============================================================
// NOTIFICATION COLOR
// ============================================================

function getNotificationColor(
  priority
) {
  switch (priority) {
    case "High":
      return "bg-red-500";

    case "Medium":
      return "bg-yellow-500";

    case "Low":
      return "bg-green-500";

    default:
      return "bg-blue-500";
  }
}

// ============================================================
// NOTIFICATION PRIORITY
// ============================================================

function getNotificationPriority(
  priority
) {
  switch (priority) {
    case "High":
      return "high";

    case "Medium":
      return "medium";

    case "Low":
      return "low";

    default:
      return "info";
  }
}