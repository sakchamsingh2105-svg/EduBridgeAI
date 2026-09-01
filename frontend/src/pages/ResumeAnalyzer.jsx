import { useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import html2canvas from "html2canvas-pro";
import jsPDF from "jspdf";
import API_BASE_URL from "../config";

import Sidebar from "../components/sidebar/Sidebar";

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function ScoreRing({ score = 0, size = 170, label = "Score" }) {
  const numericScore = Math.min(
    100,
    Math.max(0, Number(score) || 0)
  );

  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  const progress =
    circumference - (numericScore / 100) * circumference;

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full -rotate-90"
      >
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-white/20"
        />

        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          className="text-white transition-all duration-1000"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="text-4xl font-black tracking-tight">
          {numericScore}
        </span>

        <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
          {label}
        </span>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  title,
  value,
  subtitle,
  gradient,
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={`relative overflow-hidden rounded-3xl p-6 text-white shadow-xl ${gradient}`}
    >
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white/75">
              {title}
            </p>

            <p className="mt-3 text-5xl font-black tracking-tight">
              {value}
            </p>

            {subtitle && (
              <p className="mt-2 text-sm text-white/70">
                {subtitle}
              </p>
            )}
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl backdrop-blur">
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SectionCard({
  icon,
  title,
  subtitle,
  children,
  className = "",
}) {
  return (
    <section
      className={`rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-8 ${className}`}
    >
      <div className="flex items-start gap-4">
        {icon && (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-950/50">
            {icon}
          </div>
        )}

        <div className="min-w-0">
          <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="mt-7">{children}</div>
    </section>
  );
}

function TagList({
  items = [],
  variant = "blue",
}) {
  const variants = {
    blue:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300",

    green:
      "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300",

    red:
      "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",

    amber:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",

    purple:
      "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
  };

  if (!items?.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No items identified.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item, index) => (
        <motion.span
          key={`${item}-${index}`}
          whileHover={{ y: -2 }}
          className={`rounded-full px-4 py-2 text-sm font-bold ${variants[variant]}`}
        >
          {item}
        </motion.span>
      ))}
    </div>
  );
}

function BulletList({
  items = [],
  variant = "blue",
}) {
  const bulletColors = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    purple: "bg-purple-500",
  };

  if (!items?.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400">
        No detailed feedback available.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: 0.25,
            delay: index * 0.04,
          }}
          className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/70"
        >
          <span
            className={`mt-2 h-2 w-2 shrink-0 rounded-full ${bulletColors[variant]}`}
          />

          <p className="leading-7 text-slate-700 dark:text-slate-300">
            {item}
          </p>
        </motion.div>
      ))}
    </div>
  );
}

function ReviewText({ children }) {
  return (
    <p className="whitespace-pre-line leading-8 text-slate-700 dark:text-slate-300">
      {children || "No detailed feedback available."}
    </p>
  );
}

function ProgressBar({
  value = 0,
  label,
  description,
}) {
  const numericValue = Math.min(
    100,
    Math.max(0, Number(value) || 0)
  );

  return (
    <div>
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="font-black text-slate-900 dark:text-white">
            {label}
          </p>

          {description && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {description}
            </p>
          )}
        </div>

        <span className="font-black text-blue-600 dark:text-blue-400">
          {numericValue}
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{
            width: `${numericValue}%`,
          }}
          transition={{
            duration: 1,
            ease: "easeOut",
          }}
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"
        />
      </div>
    </div>
  );
}

function LoadingStep({
  active,
  icon,
  title,
  description,
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border p-4 transition-all duration-500 ${
        active
          ? "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30"
          : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50"
      }`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
          active
            ? "bg-blue-600 text-white shadow-lg"
            : "bg-slate-200 dark:bg-slate-700"
        }`}
      >
        {icon}
      </div>

      <div>
        <p className="font-bold text-slate-900 dark:text-white">
          {title}
        </p>

        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      {active && (
        <div className="ml-auto h-5 w-5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
      )}
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ResumeAnalyzer() {
  const [file, setFile] = useState(null);
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [activeSection, setActiveSection] =
    useState("overview");

  const [dragActive, setDragActive] = useState(false);

  const [analysisStep, setAnalysisStep] =
    useState(0);

  const analysisSteps = [
    {
      icon: "📄",
      title: "Reading your resume",
      description: "Extracting your resume content",
    },
    {
      icon: "🎯",
      title: "Checking ATS compatibility",
      description: "Evaluating structure and keywords",
    },
    {
      icon: "🧠",
      title: "Evaluating your profile",
      description: "Analyzing skills and experience",
    },
    {
      icon: "🚀",
      title: "Building recommendations",
      description: "Creating your personalized report",
    },
  ];

  // ==========================================================
  // DERIVED DATA
  // ==========================================================

  const atsScore = Math.min(
    100,
    Math.max(
      0,
      Number(review?.atsScore) || 0
    )
  );

  const resumeScoreRaw =
    Number(review?.resumeScore) || 0;

  const resumeScore = Math.min(
    100,
    Math.max(
      0,
      resumeScoreRaw <= 10
        ? resumeScoreRaw * 10
        : resumeScoreRaw
    )
  );

  const technicalSkills =
    Array.isArray(review?.technicalSkills)
      ? review.technicalSkills
      : [];

  const softSkills =
    Array.isArray(review?.softSkills)
      ? review.softSkills
      : [];

  const missingSkills =
    Array.isArray(review?.missingSkills)
      ? review.missingSkills
      : [];

  const missingKeywords =
    Array.isArray(review?.missingKeywords)
      ? review.missingKeywords
      : [];

  const strengths =
    Array.isArray(review?.strengths)
      ? review.strengths
      : [];

  const weaknesses =
    Array.isArray(review?.weaknesses)
      ? review.weaknesses
      : [];

  const suggestions =
    Array.isArray(review?.suggestions)
      ? review.suggestions
      : [];

  const keywordMatch = useMemo(() => {
    if (!review?.keywordMatch) return "0";

    return String(review.keywordMatch).replace(
      "%",
      ""
    );
  }, [review]);

  const atsLabel =
    atsScore >= 85
      ? "Excellent"
      : atsScore >= 70
      ? "Strong"
      : atsScore >= 55
      ? "Moderate"
      : "Needs Work";

  // ==========================================================
  // FILE HANDLING
  // ==========================================================

  function handleFileChange(selectedFile) {
    if (!selectedFile) return;

    if (
      selectedFile.type !==
      "application/pdf"
    ) {
      toast.error(
        "Please upload a PDF resume."
      );
      return;
    }

    if (
      selectedFile.size >
      10 * 1024 * 1024
    ) {
      toast.error(
        "Resume must be smaller than 10 MB."
      );
      return;
    }

    setFile(selectedFile);

    toast.success(
      "Resume selected."
    );
  }

  function handleInputChange(e) {
    const selectedFile =
      e.target.files?.[0];

    handleFileChange(selectedFile);
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragActive(false);

    const droppedFile =
      e.dataTransfer.files?.[0];

    handleFileChange(droppedFile);
  }

  // ==========================================================
  // UPLOAD / ANALYZE
  // ==========================================================

  const uploadResume = async () => {
    if (!file) {
      toast.error(
        "Please select a PDF resume."
      );
      return;
    }

    const formData = new FormData();

formData.append("resume", file);

if (auth.currentUser?.uid) {
  formData.append(
    "uid",
    auth.currentUser.uid
  );
}

    try {
      setLoading(true);
      setReview(null);
      setActiveSection("overview");
      setAnalysisStep(0);

      const stepTimer = setInterval(() => {
        setAnalysisStep((current) => {
          if (
            current >=
            analysisSteps.length - 1
          ) {
            return current;
          }

          return current + 1;
        });
      }, 3000);

      try {
        const response =
          await axios.post(
            `${API_BASE_URL}/resume-review`,
            formData,
            {
              headers: {
                "Content-Type":
                  "multipart/form-data",
              },
              timeout: 120000,
            }
          );

        const reviewData =
          response.data;

        setReview(reviewData);

        try {
          const user =
            auth.currentUser;

          if (user) {
            await addDoc(
              collection(
                db,
                "users",
                user.uid,
                "resumes"
              ),
              {
                fileName:
                  file.name,

                atsScore:
                  reviewData.atsScore,

                resumeScore:
                  reviewData.resumeScore,

                keywordMatch:
                  reviewData.keywordMatch,

                summary:
                  reviewData.summary,

                strengths:
                  reviewData.strengths,

                weaknesses:
                  reviewData.weaknesses,

                technicalSkills:
                  reviewData.technicalSkills,

                softSkills:
                  reviewData.softSkills,

                missingSkills:
                  reviewData.missingSkills,

                missingKeywords:
                  reviewData.missingKeywords,

                projectReview:
                  reviewData.projectReview,

                educationReview:
                  reviewData.educationReview,

                experienceReview:
                  reviewData.experienceReview,

                leadershipReview:
                  reviewData.leadershipReview,

                formattingReview:
                  reviewData.formattingReview,

                grammarReview:
                  reviewData.grammarReview,

                suggestions:
                  reviewData.suggestions,

                verdict:
                  reviewData.verdict,

                createdAt:
                  serverTimestamp(),
              }
            );
          }
        } catch (
          firestoreError
        ) {
          console.error(
            "Resume Firestore save error:",
            firestoreError
          );
        }

        toast.success(
          "Resume intelligence report is ready!"
        );
      } finally {
        clearInterval(stepTimer);
      }
    } catch (error) {
      console.error(
        "Resume analysis error:",
        error
      );

      toast.error(
        error?.response?.data?.error ||
          error?.message ||
          "Resume analysis failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // RESET
  // ==========================================================

  function resetAnalyzer() {
    setFile(null);
    setReview(null);
    setLoading(false);
    setActiveSection("overview");
    setAnalysisStep(0);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    toast.success(
      "Ready to analyze another resume."
    );
  }

  // ==========================================================
  // EXPORT
  // ==========================================================

  async function downloadPDF() {
    const reportElement = document.getElementById("resume-report");

    if (!reportElement) {
      toast.error("Resume report is not ready to export.");
      return;
    }

    try {
      toast.loading("Preparing your complete PDF...", {
        id: "resume-pdf-export",
      });

      // Make sure the entire report is rendered from the top rather than
      // only the currently visible viewport. html2canvas supports explicit
      // width/height/window/scroll configuration for this purpose.
      const canvas = await html2canvas(reportElement, {
        scale: Math.min(2, window.devicePixelRatio || 1.5),
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        width: reportElement.scrollWidth,
        height: reportElement.scrollHeight,
        windowWidth: reportElement.scrollWidth,
        windowHeight: reportElement.scrollHeight,
        scrollX: 0,
        scrollY: 0,
        x: 0,
        y: 0,
      });

      const imageData = canvas.toDataURL("image/jpeg", 0.95);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 8;
      const printableWidth = pageWidth - margin * 2;
      const printableHeight = pageHeight - margin * 2;

      // Convert the full canvas into A4-sized vertical slices.
      // This prevents long reports from being cut off after the first page.
      const sourcePageHeight = Math.floor(
        (canvas.width * printableHeight) / printableWidth
      );

      let sourceY = 0;
      let pageNumber = 0;

      while (sourceY < canvas.height) {
        const sliceHeight = Math.min(
          sourcePageHeight,
          canvas.height - sourceY
        );

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;

        const context = pageCanvas.getContext("2d");

        if (!context) {
          throw new Error("Unable to prepare PDF page canvas.");
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

        context.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );

        const pageImage = pageCanvas.toDataURL("image/jpeg", 0.95);
        const renderedHeight =
          (sliceHeight * printableWidth) / canvas.width;

        if (pageNumber > 0) {
          pdf.addPage();
        }

        pdf.addImage(
          pageImage,
          "JPEG",
          margin,
          margin,
          printableWidth,
          renderedHeight,
          undefined,
          "FAST"
        );

        sourceY += sliceHeight;
        pageNumber += 1;
      }

      pdf.save("Resume-Analysis.pdf");

      toast.success(
        "Complete resume report exported successfully!",
        { id: "resume-pdf-export" }
      );
    } catch (error) {
      console.error("PDF export error:", error);

      toast.error(
        "Unable to export the complete PDF.",
        { id: "resume-pdf-export" }
      );
    }
  }

  // ==========================================================
  // COPY
  // ==========================================================

  async function copySummary() {
    if (!review) return;

    const report = `
EduBridgeAI Resume Intelligence Report

ATS Score: ${review.atsScore ?? 0}/100
Resume Score: ${review.resumeScore ?? 0}/10
Keyword Match: ${review.keywordMatch ?? "0%"}

Professional Summary:
${review.summary || ""}

Strengths:
${strengths.join("\n")}

Weaknesses:
${weaknesses.join("\n")}

Technical Skills:
${technicalSkills.join(", ")}

Soft Skills:
${softSkills.join(", ")}

Missing Skills:
${missingSkills.join(", ")}

Missing Keywords:
${missingKeywords.join(", ")}

Project Review:
${review.projectReview || ""}

Education Review:
${review.educationReview || ""}

Experience Review:
${review.experienceReview || ""}

Leadership Review:
${review.leadershipReview || ""}

Formatting Review:
${review.formattingReview || ""}

Grammar Review:
${review.grammarReview || ""}

AI Suggestions:
${suggestions.join("\n")}

Final Verdict:
${review.verdict || ""}
`;

    try {
      await navigator.clipboard.writeText(
        report.trim()
      );

      toast.success(
        "Resume report copied to clipboard."
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Could not copy the report."
      );
    }
  }

  // ==========================================================
  // UPLOAD VIEW
  // ==========================================================

  if (!review && !loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        {/* SAME SIDEBAR AS SAVED UNIVERSITIES */}
        <Sidebar />

        {/* PAGE CONTENT */}
        <div className="ml-72 min-h-screen">
          {/* HERO */}

          <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />

            <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-6 py-14 lg:px-8">
              <div className="max-w-4xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-black text-blue-600 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />

                  AI RESUME INTELLIGENCE
                </div>

                <h1 className="mt-6 text-5xl font-black tracking-tight text-slate-900 dark:text-white sm:text-6xl">
                  Turn your resume into a

                  <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    stronger application.
                  </span>
                </h1>

                <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">
                  Get a comprehensive AI-powered
                  evaluation of your resume —
                  including ATS compatibility,
                  skills, projects, leadership,
                  formatting, missing keywords,
                  and personalized recommendations.
                </p>
              </div>

              {/* TRUST INDICATORS */}

              <div className="mt-8 flex flex-wrap gap-3">
                {[
                  "🎯 ATS Analysis",
                  "💻 Skills Intelligence",
                  "📊 Resume Scoring",
                  "🚀 AI Recommendations",
                ].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-bold text-slate-600 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* WORKSPACE */}

          <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
              {/* UPLOAD PANEL */}

              <div className="rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-200 px-7 py-6 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                        Upload your resume
                      </h2>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        PDF format · Maximum 10 MB
                      </p>
                    </div>

                    <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-950/50 sm:flex">
                      📄
                    </div>
                  </div>
                </div>

                <div className="p-7">
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() =>
                      setDragActive(false)
                    }
                    onDrop={handleDrop}
                    className={`group flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
                      dragActive
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
                        : "border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/50 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-blue-600 dark:hover:bg-blue-950/20"
                    }`}
                  >
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handleInputChange}
                      className="hidden"
                    />

                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-4xl shadow-lg dark:bg-slate-900">
                      {file ? "✅" : "📄"}
                    </div>

                    <h3 className="mt-6 text-xl font-black text-slate-900 dark:text-white">
                      {file
                        ? "Resume selected"
                        : "Drop your resume here"}
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                      {file
                        ? file.name
                        : "Drag and drop your PDF here, or click anywhere to browse your computer."}
                    </p>

                    {!file && (
                      <span className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition group-hover:bg-blue-700">
                        Choose PDF Resume
                      </span>
                    )}
                  </label>

                  {file && (
                    <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/20">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white">
                          ✓
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-bold text-green-700 dark:text-green-400">
                            Ready to analyze
                          </p>

                          <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                            {file.name}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setFile(null)
                        }
                        className="rounded-lg px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-red-600 dark:hover:bg-slate-800"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <button
                    onClick={uploadResume}
                    disabled={
                      loading || !file
                    }
                    className="mt-6 h-14 w-full rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-base font-black text-white shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    🚀 Analyze My Resume
                  </button>

                  <p className="mt-4 text-center text-xs text-slate-400">
                    Your resume will be analyzed across multiple dimensions.
                  </p>
                </div>
              </div>

              {/* SIDE PANEL */}

              <div className="space-y-5">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-950/50">
                    🧠
                  </div>

                  <h3 className="mt-5 text-xl font-black text-slate-900 dark:text-white">
                    What AI analyzes
                  </h3>

                  <div className="mt-5 space-y-3">
                    {[
                      ["🎯", "ATS compatibility"],
                      ["💻", "Technical skills"],
                      ["🤝", "Soft skills"],
                      ["🚀", "Projects & impact"],
                      ["👑", "Leadership"],
                      ["🔍", "Keywords & gaps"],
                    ].map(
                      ([icon, title]) => (
                        <div
                          key={title}
                          className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                        >
                          <span>{icon}</span>

                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            {title}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-xl">
                  <div className="text-3xl">
                    💡
                  </div>

                  <h3 className="mt-4 text-xl font-black">
                    Pro tip
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-blue-50">
                    The strongest resumes don't simply
                    list what you did. They demonstrate
                    measurable impact, technical depth,
                    leadership and evidence of initiative.
                  </p>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ==========================================================
  // LOADING VIEW
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Sidebar />

        <div className="ml-72 min-h-screen">
          <div className="mx-auto max-w-4xl px-6 py-16">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-12">
              <div className="text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-purple-600 text-3xl text-white shadow-xl">
                  🤖
                </div>

                <h1 className="mt-7 text-3xl font-black text-slate-900 dark:text-white">
                  Building your resume intelligence report
                </h1>

                <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-500 dark:text-slate-400">
                  EduBridgeAI is analyzing your resume across
                  ATS compatibility, skills, experience,
                  projects, formatting and admissions impact.
                </p>
              </div>

              <div className="mt-10 space-y-4">
                {analysisSteps.map(
                  (step, index) => (
                    <LoadingStep
                      key={step.title}
                      {...step}
                      active={
                        index ===
                        analysisStep
                      }
                    />
                  )
                )}
              </div>

              <div className="mt-8 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <motion.div
                  initial={{
                    width: "5%",
                  }}
                  animate={{
                    width: `${Math.min(
                      95,
                      ((analysisStep + 1) /
                        analysisSteps.length) *
                        100
                    )}%`,
                  }}
                  transition={{
                    duration: 0.7,
                  }}
                  className="h-2 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"
                />
              </div>

              <p className="mt-4 text-center text-xs font-semibold text-slate-400">
                This can take 20–60 seconds depending on your resume.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RESULTS
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* ====================================================
          SAME SIDEBAR AS SAVED UNIVERSITIES
      ==================================================== */}

      <Sidebar />

      {/* ====================================================
          RESUME ANALYZER CONTENT
      ==================================================== */}

      <div className="ml-72 min-h-screen">
        {/* RESULT HEADER */}

        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />

          <div className="relative mx-auto max-w-7xl px-6 py-12 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-black text-green-600 dark:bg-green-950/30 dark:text-green-400">
                  <span className="h-2 w-2 rounded-full bg-green-500" />

                  ANALYSIS COMPLETE
                </div>

                <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                  Your Resume Intelligence Report
                </h1>

                <p className="mt-3 max-w-3xl text-lg leading-7 text-slate-500 dark:text-slate-400">
                  A comprehensive AI evaluation of your
                  resume, built to help you strengthen your
                  university, internship and scholarship profile.
                </p>

                {file && (
                  <div className="mt-5 inline-flex max-w-full items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold shadow-sm dark:bg-slate-900">
                    📄

                    <span className="max-w-[280px] truncate">
                      {file.name}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={copySummary}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  📋 Copy Report
                </button>

                <button
                  onClick={downloadPDF}
                  className="rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-green-700"
                >
                  📄 Export PDF
                </button>

                <button
                  onClick={resetAnalyzer}
                  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700"
                >
                  🔄 New Analysis
                </button>
              </div>
            </div>
          </div>
        </section>

        <main
          id="resume-report"
          className="mx-auto max-w-7xl px-6 py-10 lg:px-8"
        >
          {/* SCORE HERO */}

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 shadow-2xl sm:p-10">
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-purple-400/20 blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr]">
              <ScoreRing
                score={atsScore}
                size={190}
                label="ATS"
              />

              <div className="text-white">
                <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-100">
                  Resume Performance
                </p>

                <h2 className="mt-2 text-4xl font-black">
                  {atsLabel}
                </h2>

                <p className="mt-4 max-w-3xl text-base leading-8 text-blue-50">
                  {review?.summary ||
                    "Your resume has been evaluated across ATS compatibility, skills, experience, projects, formatting and overall professional impact."}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
                    🤖 AI Evaluated
                  </span>

                  <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
                    🎯 ATS Focused
                  </span>

                  <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
                    🚀 Career Ready
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* TOP STATS */}

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon="🎯"
              title="ATS Score"
              value={atsScore}
              subtitle="out of 100"
              gradient="bg-gradient-to-br from-green-500 to-emerald-700"
            />

            <StatCard
              icon="📊"
              title="Resume Score"
              value={
                resumeScoreRaw
                  ? resumeScoreRaw
                  : 0
              }
              subtitle="out of 10"
              gradient="bg-gradient-to-br from-blue-500 to-indigo-700"
            />

            <StatCard
              icon="🔍"
              title="Keyword Match"
              value={`${keywordMatch}%`}
              subtitle="resume relevance"
              gradient="bg-gradient-to-br from-purple-500 to-violet-700"
            />

            <StatCard
              icon="💻"
              title="Technical Skills"
              value={technicalSkills.length}
              subtitle="identified"
              gradient="bg-gradient-to-br from-slate-700 to-slate-950"
            />
          </div>

          {/* NAVIGATION */}

          <div className="sticky top-4 z-20 mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
            <div className="flex min-w-max gap-2">
              {[
                ["overview", "📊 Overview"],
                ["skills", "💻 Skills"],
                ["experience", "🚀 Profile"],
                ["ats", "🎯 ATS"],
                ["improve", "✨ Improve"],
              ].map(
                ([id, label]) => (
                  <button
                    key={id}
                    onClick={() =>
                      setActiveSection(id)
                    }
                    className={`rounded-xl px-5 py-3 text-sm font-black transition ${
                      activeSection === id
                        ? "bg-blue-600 text-white shadow-lg"
                        : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>
          </div>

          {/* OVERVIEW */}

          {activeSection === "overview" && (
            <div className="mt-8 space-y-8">
              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="📝"
                  title="Professional Summary"
                  subtitle="The overall impression created by your resume"
                >
                  <ReviewText>
                    {review?.summary}
                  </ReviewText>
                </SectionCard>

                <SectionCard
                  icon="🏆"
                  title="Final Verdict"
                  subtitle="The bottom line from your AI evaluation"
                  className="border-blue-200 dark:border-blue-900"
                >
                  <ReviewText>
                    {review?.verdict}
                  </ReviewText>
                </SectionCard>
              </div>

              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="💪"
                  title="Your Strengths"
                  subtitle="What your resume already does well"
                >
                  <BulletList
                    items={strengths}
                    variant="green"
                  />
                </SectionCard>

                <SectionCard
                  icon="⚠️"
                  title="Areas to Improve"
                  subtitle="The biggest opportunities for improvement"
                >
                  <BulletList
                    items={weaknesses}
                    variant="red"
                  />
                </SectionCard>
              </div>

              <SectionCard
                icon="📈"
                title="Resume Performance"
                subtitle="Your most important measurable indicators"
              >
                <div className="grid gap-7 md:grid-cols-3">
                  <ProgressBar
                    label="ATS Compatibility"
                    description="How well your resume can work with ATS systems"
                    value={atsScore}
                  />

                  <ProgressBar
                    label="Resume Quality"
                    description="Overall resume strength"
                    value={resumeScore}
                  />

                  <ProgressBar
                    label="Keyword Match"
                    description="Relevant terminology and skills"
                    value={keywordMatch}
                  />
                </div>
              </SectionCard>
            </div>
          )}

          {/* SKILLS */}

          {activeSection === "skills" && (
            <div className="mt-8 space-y-8">
              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="💻"
                  title="Technical Skills"
                  subtitle="Technical capabilities identified in your resume"
                >
                  <TagList
                    items={technicalSkills}
                    variant="blue"
                  />
                </SectionCard>

                <SectionCard
                  icon="🤝"
                  title="Soft Skills"
                  subtitle="Communication, leadership and interpersonal capabilities"
                >
                  <TagList
                    items={softSkills}
                    variant="green"
                  />
                </SectionCard>
              </div>

              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="🚨"
                  title="Missing Skills"
                  subtitle="Capabilities that could strengthen your profile"
                >
                  <TagList
                    items={missingSkills}
                    variant="red"
                  />
                </SectionCard>

                <SectionCard
                  icon="🔍"
                  title="Missing Keywords"
                  subtitle="Relevant terms your resume may benefit from adding"
                >
                  <TagList
                    items={missingKeywords}
                    variant="amber"
                  />
                </SectionCard>
              </div>
            </div>
          )}

          {/* EXPERIENCE / PROFILE */}

          {activeSection === "experience" && (
            <div className="mt-8 space-y-8">
              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="🚀"
                  title="Project Review"
                  subtitle="Technical depth, ownership and demonstrated impact"
                >
                  <ReviewText>
                    {review?.projectReview}
                  </ReviewText>
                </SectionCard>

                <SectionCard
                  icon="🎓"
                  title="Education Review"
                  subtitle="How your academic background is presented"
                >
                  <ReviewText>
                    {review?.educationReview}
                  </ReviewText>
                </SectionCard>

                <SectionCard
                  icon="💼"
                  title="Experience Review"
                  subtitle="Quality and strength of your experience"
                >
                  <ReviewText>
                    {review?.experienceReview}
                  </ReviewText>
                </SectionCard>

                <SectionCard
                  icon="👑"
                  title="Leadership Review"
                  subtitle="Evidence of initiative and leadership"
                >
                  <ReviewText>
                    {review?.leadershipReview}
                  </ReviewText>
                </SectionCard>
              </div>
            </div>
          )}

          {/* ATS */}

          {activeSection === "ats" && (
            <div className="mt-8 space-y-8">
              <SectionCard
                icon="🎯"
                title="ATS Compatibility"
                subtitle="How prepared your resume is for automated screening systems"
              >
                <div className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-center">
                  <div className="flex justify-center">
                    <div className="rounded-full bg-gradient-to-br from-green-500 via-blue-500 to-indigo-600 p-2 shadow-xl">
                      <div className="rounded-full bg-white p-2 dark:bg-slate-900">
                        <div className="rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-1">
                          <ScoreRing
                            score={atsScore}
                            size={190}
                            label="ATS"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <ProgressBar
                      label="ATS Score"
                      description="Overall compatibility"
                      value={atsScore}
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl bg-red-50 p-5 dark:bg-red-950/20">
                        <p className="text-sm font-bold text-red-600 dark:text-red-400">
                          0–54
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Needs work
                        </p>
                      </div>

                      <div className="rounded-2xl bg-amber-50 p-5 dark:bg-amber-950/20">
                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                          55–84
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Competitive
                        </p>
                      </div>

                      <div className="rounded-2xl bg-green-50 p-5 dark:bg-green-950/20">
                        <p className="text-sm font-bold text-green-600 dark:text-green-400">
                          85–100
                        </p>

                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Excellent
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>

              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="📑"
                  title="Formatting Review"
                  subtitle="Structure, readability and presentation"
                >
                  <ReviewText>
                    {review?.formattingReview}
                  </ReviewText>
                </SectionCard>

                <SectionCard
                  icon="✍️"
                  title="Grammar Review"
                  subtitle="Writing mechanics and professional presentation"
                >
                  <ReviewText>
                    {review?.grammarReview}
                  </ReviewText>
                </SectionCard>
              </div>
            </div>
          )}

          {/* IMPROVE */}

          {activeSection === "improve" && (
            <div className="mt-8 space-y-8">
              <SectionCard
                icon="🤖"
                title="AI Recommendations"
                subtitle="The highest-value changes you can make to your resume"
              >
                <div className="space-y-4">
                  {suggestions.length > 0 ? (
                    suggestions.map(
                      (tip, index) => (
                        <motion.div
                          key={index}
                          initial={{
                            opacity: 0,
                            y: 10,
                          }}
                          whileInView={{
                            opacity: 1,
                            y: 0,
                          }}
                          viewport={{
                            once: true,
                          }}
                          transition={{
                            delay:
                              index * 0.05,
                          }}
                          className="flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/20"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 font-black text-white shadow-sm">
                            {index + 1}
                          </div>

                          <p className="leading-7 text-slate-700 dark:text-slate-300">
                            {tip}
                          </p>
                        </motion.div>
                      )
                    )
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      No additional recommendations available.
                    </p>
                  )}
                </div>
              </SectionCard>

              <div className="grid gap-8 lg:grid-cols-2">
                <SectionCard
                  icon="🚨"
                  title="Priority Gaps"
                  subtitle="Skills and keywords that may strengthen your application"
                >
                  <div className="space-y-6">
                    <div>
                      <h3 className="mb-3 font-black text-slate-900 dark:text-white">
                        Missing Skills
                      </h3>

                      <TagList
                        items={missingSkills}
                        variant="red"
                      />
                    </div>

                    <div>
                      <h3 className="mb-3 font-black text-slate-900 dark:text-white">
                        Missing Keywords
                      </h3>

                      <TagList
                        items={missingKeywords}
                        variant="amber"
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  icon="✨"
                  title="Resume Strategy"
                  subtitle="A stronger resume should show evidence, not just claims"
                >
                  <div className="space-y-4">
                    {[
                      [
                        "01",
                        "Lead with impact",
                        "Show what changed because of your work.",
                      ],
                      [
                        "02",
                        "Quantify results",
                        "Use numbers, scale, rankings and measurable outcomes.",
                      ],
                      [
                        "03",
                        "Show technical depth",
                        "Explain what you built, researched or implemented.",
                      ],
                      [
                        "04",
                        "Make leadership visible",
                        "Demonstrate ownership rather than simply listing positions.",
                      ],
                    ].map(
                      ([number, title, text]) => (
                        <div
                          key={number}
                          className="flex gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-black text-white dark:bg-white dark:text-slate-900">
                            {number}
                          </div>

                          <div>
                            <h3 className="font-black text-slate-900 dark:text-white">
                              {title}
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                              {text}
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </SectionCard>
              </div>
            </div>
          )}

          {/* ORIGINAL FILE */}

          <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  📄 Analyzed Resume
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {file?.name ||
                    "Resume document"}
                </p>
              </div>

              <button
                onClick={downloadPDF}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                📄 Export Full Report
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  ATS
                </p>

                <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
                  {atsScore}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Skills
                </p>

                <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
                  {technicalSkills.length}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Missing
                </p>

                <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">
                  {missingSkills.length}
                </p>
              </div>
            </div>
          </section>

          {/* FINAL CTA */}

          <section className="mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 p-8 text-white shadow-2xl sm:p-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                  🚀
                </div>

                <h2 className="mt-5 text-3xl font-black">
                  Your resume is only the starting point.
                </h2>

                <p className="mt-4 leading-8 text-slate-300">
                  Use this report to strengthen your
                  technical evidence, leadership,
                  projects, keywords and measurable
                  impact. Then analyze the improved
                  version again and track your progress.
                </p>
              </div>

              <button
                onClick={resetAnalyzer}
                className="shrink-0 rounded-2xl bg-white px-7 py-4 font-black text-slate-900 shadow-xl transition hover:bg-slate-100"
              >
                🔄 Analyze Another Resume
              </button>
            </div>
          </section>

          {/* FOOTER */}

          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-slate-400">
              EduBridgeAI Resume Intelligence
            </p>

            <p className="mt-2 text-xs text-slate-400">
              AI-powered resume analysis for university
              admissions, internships and scholarships.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}