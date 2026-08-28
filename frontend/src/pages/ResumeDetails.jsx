import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { auth, db } from "../firebase";

import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function ResumeDetails() {
  const { id } = useParams();

  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError("You must be logged in to view this analysis.");
        setLoading(false);
        return;
      }

      try {
        const resumeRef = doc(
          db,
          "users",
          user.uid,
          "resumes",
          id
        );

        const resumeSnapshot = await getDoc(resumeRef);

        if (resumeSnapshot.exists()) {
          setResume({
            id: resumeSnapshot.id,
            ...resumeSnapshot.data(),
          });
        } else {
          setError("Resume analysis not found.");
        }
      } catch (err) {
        console.error("Error loading resume:", err);
        setError("Failed to load resume analysis.");
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [id]);

  const atsScore = Number(resume?.atsScore || 0);

  const resumeScore = Number(resume?.resumeScore || 0);

  const technicalSkills = resume?.technicalSkills || [];
  const softSkills = resume?.softSkills || [];
  const missingSkills = resume?.missingSkills || [];
  const missingKeywords = resume?.missingKeywords || [];
  const strengths = resume?.strengths || [];
  const weaknesses = resume?.weaknesses || [];
  const suggestions = resume?.suggestions || [];

  const totalSkills = technicalSkills.length + softSkills.length;

  const scoreLabel = useMemo(() => {
    if (atsScore >= 90) return "Exceptional";
    if (atsScore >= 80) return "Strong";
    if (atsScore >= 70) return "Good";
    if (atsScore >= 60) return "Needs Work";
    return "Needs Improvement";
  }, [atsScore]);

  const scoreColor = useMemo(() => {
    if (atsScore >= 80) return "text-emerald-500";
    if (atsScore >= 60) return "text-amber-500";
    return "text-red-500";
  }, [atsScore]);

  function formatDate(timestamp) {
    if (!timestamp) return "Analysis date unavailable";

    try {
      if (timestamp.toDate) {
        return timestamp.toDate().toLocaleString();
      }

      return new Date(timestamp).toLocaleString();
    } catch {
      return "Analysis date unavailable";
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="relative mx-auto h-20 w-20">
            <div className="absolute inset-0 rounded-full border-4 border-blue-100 dark:border-blue-950" />

            <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
          </div>

          <h2 className="mt-7 text-2xl font-black text-slate-900 dark:text-white">
            Loading your resume intelligence
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Preparing your personalized analysis...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-6">
        <div className="max-w-lg w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-10 text-center">
          <div className="mx-auto h-20 w-20 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center text-4xl">
            ⚠️
          </div>

          <h1 className="mt-6 text-3xl font-black text-slate-900 dark:text-white">
            Analysis unavailable
          </h1>

          <p className="mt-3 text-slate-500 dark:text-slate-400 leading-7">
            {error}
          </p>

          <Link
            to="/history"
            className="inline-flex mt-8 items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-3 font-bold text-white transition"
          >
            ← Back to Resume History
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">

      {/* ========================================================= */}
      {/* TOP NAV / BREADCRUMB */}
      {/* ========================================================= */}

      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl sticky top-0 z-30">

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <Link
              to="/history"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              ← Resume History
            </Link>

            <div className="flex items-center gap-3">

              <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                AI Analysis Complete
              </span>

              <span className="text-xs text-slate-400">
                {formatDate(resume?.createdAt)}
              </span>

            </div>

          </div>

        </div>

      </div>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-10">

        {/* ========================================================= */}
        {/* HERO */}
        {/* ========================================================= */}

        <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 text-white shadow-2xl">

          <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />

          <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl" />

          <div className="relative p-8 sm:p-12">

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">

              <div className="max-w-3xl">

                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-200">
                  <span>✦</span>
                  Resume Intelligence Report
                </div>

                <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight">
                  Your Resume
                  <span className="block text-blue-400">
                    Under the Microscope.
                  </span>
                </h1>

                <p className="mt-6 max-w-2xl text-base sm:text-lg leading-8 text-slate-300">
                  A comprehensive AI-powered evaluation of your resume,
                  covering ATS compatibility, skills, experience,
                  leadership, formatting and actionable improvements.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">

                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <p className="text-xs text-slate-400">
                      FILE
                    </p>

                    <p className="mt-1 max-w-xs truncate font-semibold">
                      {resume?.fileName || "Resume"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <p className="text-xs text-slate-400">
                      ANALYSIS
                    </p>

                    <p className="mt-1 font-semibold">
                      AI Powered
                    </p>
                  </div>

                </div>

              </div>

              {/* Overall score */}

              <div className="flex-shrink-0">

                <div className="w-52 h-52 rounded-[2rem] border border-white/10 bg-white/5 backdrop-blur-xl flex flex-col items-center justify-center shadow-2xl">

                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400 font-bold">
                    ATS Score
                  </p>

                  <div className={`mt-2 text-7xl font-black ${scoreColor}`}>
                    {atsScore}
                  </div>

                  <div className="mt-1 text-sm text-slate-400">
                    / 100
                  </div>

                  <div className="mt-3 px-3 py-1 rounded-full bg-white/10 text-xs font-bold">
                    {scoreLabel}
                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================================= */}
        {/* SCORE OVERVIEW */}
        {/* ========================================================= */}

        <section className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">

          <MetricCard
            label="ATS Compatibility"
            value={atsScore}
            suffix="/100"
            icon="🎯"
            tone="blue"
          />

          <MetricCard
            label="Resume Score"
            value={resumeScore}
            suffix="/10"
            icon="⭐"
            tone="emerald"
          />

          <MetricCard
            label="Total Skills"
            value={totalSkills}
            icon="💻"
            tone="violet"
          />

          <MetricCard
            label="Missing Skills"
            value={missingSkills.length}
            icon="⚡"
            tone="amber"
          />

        </section>

        {/* ========================================================= */}
        {/* ATS PROGRESS */}
        {/* ========================================================= */}

        <section className="mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-7 sm:p-9">

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">

            <div>

              <p className="text-xs uppercase tracking-widest font-black text-blue-600 dark:text-blue-400">
                ATS Intelligence
              </p>

              <h2 className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
                How searchable is your resume?
              </h2>

            </div>

            <div className={`text-3xl font-black ${scoreColor}`}>
              {atsScore}%
            </div>

          </div>

          <div className="mt-8 h-4 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-600 transition-all duration-1000"
              style={{
                width: `${Math.min(100, Math.max(0, atsScore))}%`,
              }}
            />

          </div>

          <div className="mt-3 flex justify-between text-xs font-semibold text-slate-400">
            <span>Needs improvement</span>
            <span>Competitive</span>
            <span>Excellent</span>
          </div>

        </section>

        {/* ========================================================= */}
        {/* SUMMARY */}
        {/* ========================================================= */}

        <SectionCard
          eyebrow="EXECUTIVE SUMMARY"
          title="What the AI sees"
          icon="🧠"
        >

          <p className="text-base sm:text-lg leading-8 text-slate-600 dark:text-slate-300">
            {resume?.summary || "No summary available for this analysis."}
          </p>

        </SectionCard>

        {/* ========================================================= */}
        {/* STRENGTHS / WEAKNESSES */}
        {/* ========================================================= */}

        <div className="mt-8 grid lg:grid-cols-2 gap-8">

          <InsightCard
            title="What you're doing well"
            icon="✓"
            tone="green"
            items={strengths}
            empty="No strengths were identified."
          />

          <InsightCard
            title="Where you're leaving points behind"
            icon="!"
            tone="red"
            items={weaknesses}
            empty="No weaknesses were identified."
          />

        </div>

        {/* ========================================================= */}
        {/* SKILLS */}
        {/* ========================================================= */}

        <div className="mt-8 grid lg:grid-cols-2 gap-8">

          <TagSection
            title="Technical Skills"
            subtitle="Skills detected from your resume"
            icon="💻"
            items={technicalSkills}
            tone="blue"
          />

          <TagSection
            title="Soft Skills"
            subtitle="Professional qualities identified"
            icon="🤝"
            items={softSkills}
            tone="emerald"
          />

        </div>

        {/* ========================================================= */}
        {/* GAPS */}
        {/* ========================================================= */}

        <div className="mt-8 grid lg:grid-cols-2 gap-8">

          <TagSection
            title="Missing Skills"
            subtitle="Skills that could strengthen your profile"
            icon="⚡"
            items={missingSkills}
            tone="red"
          />

          <TagSection
            title="Missing Keywords"
            subtitle="Terms that could improve ATS discoverability"
            icon="🔍"
            items={missingKeywords}
            tone="amber"
          />

        </div>

        {/* ========================================================= */}
        {/* DETAILED REVIEW */}
        {/* ========================================================= */}

        <div className="mt-12">

          <div className="mb-6">

            <p className="text-xs uppercase tracking-widest font-black text-blue-600 dark:text-blue-400">
              Deep Analysis
            </p>

            <h2 className="mt-2 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              Your resume, section by section
            </h2>

          </div>

          <div className="grid lg:grid-cols-2 gap-6">

            <ReviewCard
              icon="🚀"
              title="Project Review"
              text={resume?.projectReview}
            />

            <ReviewCard
              icon="🎓"
              title="Education Review"
              text={resume?.educationReview}
            />

            <ReviewCard
              icon="💼"
              title="Experience Review"
              text={resume?.experienceReview}
            />

            <ReviewCard
              icon="👑"
              title="Leadership Review"
              text={resume?.leadershipReview}
            />

            <ReviewCard
              icon="📐"
              title="Formatting Review"
              text={resume?.formattingReview}
            />

            <ReviewCard
              icon="✍️"
              title="Grammar Review"
              text={resume?.grammarReview}
            />

          </div>

        </div>

        {/* ========================================================= */}
        {/* ACTIONABLE SUGGESTIONS */}
        {/* ========================================================= */}

        <section className="mt-12">

          <div className="mb-6">

            <p className="text-xs uppercase tracking-widest font-black text-violet-600 dark:text-violet-400">
              AI Action Center
            </p>

            <h2 className="mt-2 text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
              Your highest-impact improvements
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Turn the analysis into concrete changes.
            </p>

          </div>

          <div className="space-y-4">

            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="group flex gap-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >

                  <div className="flex-shrink-0 h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="flex-1">

                    <p className="text-slate-700 dark:text-slate-300 leading-7">
                      {suggestion}
                    </p>

                  </div>

                  <div className="hidden sm:flex items-center text-slate-300 dark:text-slate-700 group-hover:text-blue-500 transition">
                    →
                  </div>

                </div>
              ))
            ) : (
              <EmptyState text="No AI suggestions are available." />
            )}

          </div>

        </section>

        {/* ========================================================= */}
        {/* FINAL VERDICT */}
        {/* ========================================================= */}

        <section className="mt-12 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-blue-950 to-slate-950 text-white shadow-2xl">

          <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative p-8 sm:p-12">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 text-xs font-black uppercase tracking-widest text-blue-200">
              🏆 AI Verdict
            </div>

            <h2 className="mt-6 text-3xl sm:text-4xl font-black">
              The bottom line
            </h2>

            <p className="mt-6 max-w-4xl text-lg leading-9 text-blue-100">
              {resume?.verdict ||
                "No final verdict is available for this analysis."}
            </p>

          </div>

        </section>

        {/* ========================================================= */}
        {/* FINAL CTA */}
        {/* ========================================================= */}

        <section className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-7 sm:p-8 shadow-sm">

          <div>

            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Ready to improve your resume?
            </h3>

            <p className="mt-1 text-slate-500 dark:text-slate-400">
              Make the changes, then run another analysis.
            </p>

          </div>

          <Link
            to="/resume"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 font-bold shadow-lg shadow-blue-600/20 transition"
          >
            Analyze New Resume
            <span>→</span>
          </Link>

        </section>

      </main>

    </div>
  );
}


/* ============================================================= */
/* METRIC CARD */
/* ============================================================= */

function MetricCard({
  label,
  value,
  suffix = "",
  icon,
  tone = "blue",
}) {
  const tones = {
    blue: {
      bg: "bg-blue-50 dark:bg-blue-950/30",
      icon: "bg-blue-100 dark:bg-blue-900/50",
      text: "text-blue-600 dark:text-blue-400",
    },

    emerald: {
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
      icon: "bg-emerald-100 dark:bg-emerald-900/50",
      text: "text-emerald-600 dark:text-emerald-400",
    },

    violet: {
      bg: "bg-violet-50 dark:bg-violet-950/30",
      icon: "bg-violet-100 dark:bg-violet-900/50",
      text: "text-violet-600 dark:text-violet-400",
    },

    amber: {
      bg: "bg-amber-50 dark:bg-amber-950/30",
      icon: "bg-amber-100 dark:bg-amber-900/50",
      text: "text-amber-600 dark:text-amber-400",
    },
  };

  const style = tones[tone] || tones.blue;

  return (
    <div
      className={`${style.bg} rounded-2xl border border-slate-200/70 dark:border-slate-800 p-5`}
    >

      <div className="flex items-center justify-between">

        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
          {label}
        </p>

        <div
          className={`h-10 w-10 rounded-xl ${style.icon} flex items-center justify-center text-lg`}
        >
          {icon}
        </div>

      </div>

      <div className={`mt-5 text-4xl font-black ${style.text}`}>
        {value}
        {suffix && (
          <span className="ml-1 text-sm font-bold opacity-60">
            {suffix}
          </span>
        )}
      </div>

    </div>
  );
}


/* ============================================================= */
/* SECTION CARD */
/* ============================================================= */

function SectionCard({
  eyebrow,
  title,
  icon,
  children,
}) {
  return (
    <section className="mt-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-7 sm:p-9">

      <div className="flex items-start gap-4">

        <div className="h-12 w-12 flex-shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-xl">
          {icon}
        </div>

        <div>

          <p className="text-xs font-black tracking-widest text-blue-600 dark:text-blue-400">
            {eyebrow}
          </p>

          <h2 className="mt-1 text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            {title}
          </h2>

        </div>

      </div>

      <div className="mt-7">
        {children}
      </div>

    </section>
  );
}


/* ============================================================= */
/* INSIGHT CARD */
/* ============================================================= */

function InsightCard({
  title,
  icon,
  tone,
  items,
  empty,
}) {
  const styles = {
    green: {
      icon: "bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600",
      border: "border-emerald-100 dark:border-emerald-900/50",
      badge: "bg-emerald-50 dark:bg-emerald-950/30",
    },

    red: {
      icon: "bg-red-100 dark:bg-red-950/40 text-red-600",
      border: "border-red-100 dark:border-red-900/50",
      badge: "bg-red-50 dark:bg-red-950/30",
    },
  };

  const style = styles[tone] || styles.green;

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-3xl border ${style.border} shadow-sm p-7`}
    >

      <div className="flex items-center gap-4">

        <div
          className={`h-12 w-12 rounded-xl ${style.icon} flex items-center justify-center text-xl font-black`}
        >
          {icon}
        </div>

        <h3 className="text-2xl font-black text-slate-900 dark:text-white">
          {title}
        </h3>

      </div>

      {items.length > 0 ? (
        <div className="mt-7 space-y-3">

          {items.map((item, index) => (
            <div
              key={index}
              className={`${style.badge} rounded-xl p-4 text-sm leading-7 text-slate-700 dark:text-slate-300`}
            >
              {item}
            </div>
          ))}

        </div>
      ) : (
        <div className="mt-7">
          <EmptyState text={empty} />
        </div>
      )}

    </div>
  );
}


/* ============================================================= */
/* TAG SECTION */
/* ============================================================= */

function TagSection({
  title,
  subtitle,
  icon,
  items,
  tone,
}) {
  const styles = {
    blue: "bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-900/50",
    emerald: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/50",
    red: "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 border-red-100 dark:border-red-900/50",
    amber: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-100 dark:border-amber-900/50",
  };

  const style = styles[tone] || styles.blue;

  return (
    <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm p-7">

      <div className="flex items-center gap-4">

        <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl">
          {icon}
        </div>

        <div>

          <h3 className="text-2xl font-black text-slate-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>

        </div>

      </div>

      {items.length > 0 ? (
        <div className="mt-7 flex flex-wrap gap-2.5">

          {items.map((item, index) => (
            <span
              key={index}
              className={`rounded-full border px-4 py-2 text-sm font-bold ${style}`}
            >
              {item}
            </span>
          ))}

        </div>
      ) : (
        <div className="mt-7">
          <EmptyState text="No items were identified." />
        </div>
      )}

    </section>
  );
}


/* ============================================================= */
/* REVIEW CARD */
/* ============================================================= */

function ReviewCard({
  icon,
  title,
  text,
}) {
  return (
    <article className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">

      <div className="flex items-center gap-4">

        <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl group-hover:scale-110 transition">
          {icon}
        </div>

        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          {title}
        </h3>

      </div>

      <p className="mt-6 text-slate-600 dark:text-slate-300 leading-8">
        {text || "No information available for this section."}
      </p>

    </article>
  );
}


/* ============================================================= */
/* EMPTY STATE */
/* ============================================================= */

function EmptyState({ text }) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-5 text-sm text-slate-500 dark:text-slate-400">
      {text}
    </div>
  );
}