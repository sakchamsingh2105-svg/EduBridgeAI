import { useMemo, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import toast from "react-hot-toast";

import { auth } from "../firebase";

import { saveEssayReview } from "../services/essayService";

import API_BASE_URL from "../config";

import Sidebar from "../components/sidebar/Sidebar";

import Textarea from "../components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import AILoader from "../components/ui/AILoader";

// ============================================================
// SCORE RING
// ============================================================

function ScoreRing({ score = 0, size = 150 }) {
  const numericScore = Math.min(
    100,
    Math.max(0, Number(score) || 0)
  );

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const progress =
    circumference -
    (numericScore / 100) * circumference;

  return (
    <div
      className="relative flex items-center justify-center"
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
        <span className="text-4xl font-black">
          {numericScore}
        </span>

        <span className="text-xs font-semibold uppercase tracking-widest text-white/70">
          / 100
        </span>
      </div>
    </div>
  );
}

// ============================================================
// METRIC CARD
// ============================================================

function MetricCard({
  icon,
  title,
  score,
  description,
}) {
  const numericScore = Math.min(
    100,
    Math.max(0, Number(score) || 0)
  );

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-950/40">
            {icon}
          </div>

          <div className="min-w-0">
            <h3 className="font-bold text-slate-900 dark:text-white">
              {title}
            </h3>

            {description && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {description}
              </p>
            )}
          </div>
        </div>

        <span className="text-xl font-black text-blue-600 dark:text-blue-400">
          {numericScore}
        </span>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-1000"
          style={{
            width: `${numericScore}%`,
          }}
        />
      </div>
    </div>
  );
}

// ============================================================
// REVIEW CARD
// ============================================================

function ReviewCard({
  icon,
  title,
  subtitle,
  content,
  variant = "default",
}) {
  const variants = {
    default:
      "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",

    blue:
      "border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/20",

    green:
      "border-green-200 dark:border-green-900 bg-green-50/70 dark:bg-green-950/20",

    red:
      "border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/20",

    purple:
      "border-purple-200 dark:border-purple-900 bg-purple-50/70 dark:bg-purple-950/20",

    amber:
      "border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/20",
  };

  const bullet =
    variant === "green"
      ? "✓"
      : variant === "red"
      ? "!"
      : "•";

  return (
    <div
      className={`rounded-3xl border p-7 shadow-sm transition-all duration-300 hover:shadow-lg ${
        variants[variant] || variants.default
      }`}
    >
      <div className="flex items-start gap-4">
        {icon && (
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/70 text-2xl shadow-sm dark:bg-slate-800/70">
            {icon}
          </div>
        )}

        <div className="min-w-0">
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
        {Array.isArray(content) ? (
          content.length > 0 ? (
            <ul className="space-y-3">
              {content.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-xl bg-white/70 p-4 text-slate-700 dark:bg-slate-800/70 dark:text-slate-300"
                >
                  <span className="mt-0.5 font-bold text-blue-500">
                    {bullet}
                  </span>

                  <span className="leading-7">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500 dark:text-slate-400">
              No feedback available.
            </p>
          )
        ) : (
          <p className="whitespace-pre-wrap leading-8 text-slate-700 dark:text-slate-300">
            {content || "No feedback available."}
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================
// WORD COUNT
// ============================================================

function WordCountBar({ count }) {
  const percentage = Math.min(
    100,
    Math.round((count / 650) * 100)
  );

  let label = "Start writing";
  let color = "bg-slate-400";

  if (count > 0 && count < 300) {
    label = "A little short";
    color = "bg-amber-500";
  } else if (count >= 300 && count < 500) {
    label = "Good length";
    color = "bg-blue-500";
  } else if (count >= 500 && count <= 650) {
    label = "Ideal range";
    color = "bg-green-500";
  } else if (count > 650) {
    label = "Over recommended limit";
    color = "bg-red-500";
  }

  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between text-sm font-semibold">
        <span className="text-slate-600 dark:text-slate-300">
          {label}
        </span>

        <span className="text-slate-400">
          {count}/650
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function EssayReviewer() {
  const [essay, setEssay] = useState("");
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(false);

  const [activeSection, setActiveSection] =
    useState("overview");

  const wordCount = useMemo(() => {
    return essay.trim()
      ? essay.trim().split(/\s+/).length
      : 0;
  }, [essay]);

  // ==========================================================
  // BACKEND SCORE IS 0-10
  // UI SCORE IS 0-100
  // ==========================================================

  const overallScore =
    Math.min(
      100,
      Math.max(
        0,
        (Number(review?.overallScore) || 0) * 10
      )
    );

  const scoreLabel =
    overallScore >= 90
      ? "Exceptional"
      : overallScore >= 80
      ? "Excellent"
      : overallScore >= 70
      ? "Strong"
      : overallScore >= 60
      ? "Developing"
      : "Needs Improvement";

  // ==========================================================
  // REVIEW ESSAY
  // ==========================================================

  async function reviewEssay() {
    // --------------------------------------------------------
    // VALIDATE ESSAY
    // --------------------------------------------------------

    if (!essay.trim()) {
      toast.error(
        "Please enter your essay."
      );

      return;
    }

    // --------------------------------------------------------
    // VALIDATE FIREBASE USER
    // --------------------------------------------------------

    const currentUser =
      auth.currentUser;

    if (!currentUser) {
      toast.error(
        "Please log in before reviewing your essay."
      );

      return;
    }

    try {
      setLoading(true);

      setReview(null);

      setActiveSection(
        "overview"
      );

      console.log(
        "📝 Starting essay review..."
      );

      console.log(
        "👤 Firebase User:",
        currentUser.uid
      );

      // ======================================================
      // SEND ESSAY + UID TO BACKEND
      // ======================================================

      const response =
        await axios.post(
          `${API_BASE_URL}/review-essay`,
          {
            essay: essay.trim(),

            // IMPORTANT:
            // Backend requires this UID to create
            // the Firestore notification.
            uid: currentUser.uid,
          }
        );

      console.log(
        "✅ Essay review response:",
        response.data
      );

      // ======================================================
      // GET REVIEW DATA
      // ======================================================

      const reviewData =
        response.data?.review ||
        response.data;

      if (!reviewData) {
        throw new Error(
          "The AI returned an empty review."
        );
      }

      // ======================================================
      // SAVE REVIEW TO FIRESTORE
      // ======================================================

      try {
        await saveEssayReview(
          currentUser.uid,
          {
            essay: essay.trim(),
            ...reviewData,
          }
        );

        console.log(
          "💾 Essay review saved successfully."
        );
      } catch (saveError) {
        // Saving the history should not prevent
        // the user from seeing their AI result.

        console.error(
          "❌ Failed to save essay review:",
          saveError
        );

        toast.error(
          "Review completed, but saving to history failed."
        );
      }

      // ======================================================
      // DISPLAY REVIEW
      // ======================================================

      setReview(
        reviewData
      );

      // ======================================================
      // IMPORTANT:
      //
      // DO NOT create a notification here.
      //
      // The backend essay.js creates exactly ONE
      // notification after successful AI analysis.
      // ======================================================

      toast.success(
        "Your essay intelligence report is ready!"
      );

    } catch (error) {
      console.error(
        "❌ Essay review error:",
        error
      );

      // ======================================================
      // HANDLE BACKEND ERRORS
      // ======================================================

      const backendMessage =
        error.response?.data?.error;

      if (
        error.response?.status === 401
      ) {
        toast.error(
          "Your account could not be verified. Please log in again."
        );
      } else {
        toast.error(
          backendMessage ||
            error.message ||
            "Essay review failed."
        );
      }

    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // RESET
  // ==========================================================

  function resetReview() {
    setReview(null);

    setEssay("");

    setActiveSection(
      "overview"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    toast.success(
      "Ready for a new essay."
    );
  }

  // ==========================================================
  // COPY REPORT
  // ==========================================================

  async function copyFeedback() {
    if (!review) return;

    const text = `
EduBridgeAI Essay Intelligence Report

Overall Score:
${review.overallScore}/10

Summary:
${review.summary || ""}

Strengths:
${
  Array.isArray(review.strengths)
    ? review.strengths.join("\n")
    : review.strengths || ""
}

Weaknesses:
${
  Array.isArray(review.weaknesses)
    ? review.weaknesses.join("\n")
    : review.weaknesses || ""
}

Grammar:
${review.grammarReview || ""}

Storytelling:
${review.storytellingReview || ""}

Authenticity:
${review.authenticityReview || ""}

Admissions Impact:
${review.admissionsImpact || ""}

Suggestions:
${
  Array.isArray(review.suggestions)
    ? review.suggestions.join("\n")
    : review.suggestions || ""
}

Final Verdict:
${review.finalVerdict || ""}
`;

    try {
      await navigator.clipboard.writeText(
        text.trim()
      );

      toast.success(
        "Feedback copied to clipboard."
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Could not copy feedback."
      );
    }
  }

  // ==========================================================
  // COPY ESSAY
  // ==========================================================

  async function copyEssay() {
    try {
      await navigator.clipboard.writeText(
        essay
      );

      toast.success(
        "Essay copied."
      );
    } catch (error) {
      console.error(error);

      toast.error(
        "Could not copy essay."
      );
    }
  }

  // ==========================================================
  // EXPORT PDF
  // ==========================================================

  async function downloadPDF() {
    if (!review) {
      toast.error("Nothing to export.");
      return;
    }

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      const bottomMargin = 16;
      let y = margin;

      const addPageIfNeeded = (height = 7) => {
        if (y + height > pageHeight - bottomMargin) {
          pdf.addPage();
          y = margin;
        }
      };

      const addTitle = (text) => {
        addPageIfNeeded(12);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(20);
        pdf.setTextColor(30, 41, 59);
        const lines = pdf.splitTextToSize(text, contentWidth);
        pdf.text(lines, margin, y);
        y += lines.length * 8 + 4;
      };

      const addSection = (text) => {
        addPageIfNeeded(12);
        y += 3;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.setTextColor(37, 99, 235);
        pdf.text(text, margin, y);
        y += 7;
      };

      const addLabel = (text) => {
        addPageIfNeeded(8);
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10.5);
        pdf.setTextColor(71, 85, 105);
        pdf.text(text, margin, y);
        y += 5;
      };

      const addParagraph = (text, options = {}) => {
        const value = String(text ?? "").trim();
        if (!value) return;

        const fontSize = options.fontSize || 10;
        const lineHeight = options.lineHeight || 5;
        const indent = options.indent || 0;
        const color = options.color || [51, 65, 85];
        const lines = pdf.splitTextToSize(
          value,
          contentWidth - indent
        );

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(fontSize);
        pdf.setTextColor(...color);

        for (const line of lines) {
          addPageIfNeeded(lineHeight);
          pdf.text(line, margin + indent, y);
          y += lineHeight;
        }

        y += 2;
      };

      const addList = (items) => {
        const values = Array.isArray(items)
          ? items
          : items
          ? [items]
          : [];

        values.forEach((item) => {
          const value = String(item ?? "").trim();
          if (!value) return;

          const lines = pdf.splitTextToSize(
            value,
            contentWidth - 7
          );

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(10);
          pdf.setTextColor(51, 65, 85);

          for (let i = 0; i < lines.length; i += 1) {
            addPageIfNeeded(5);
            if (i === 0) {
              pdf.setFont("helvetica", "bold");
              pdf.text("-", margin, y);
              pdf.setFont("helvetica", "normal");
            }
            pdf.text(lines[i], margin + 5, y);
            y += 5;
          }

          y += 1;
        });
      };

      // --------------------------------------------------------
      // HEADER
      // --------------------------------------------------------

      addTitle("EduBridgeAI Essay Intelligence Report");

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139);
      pdf.text(
        `Generated by EduBridgeAI | ${new Date().toLocaleDateString()}`,
        margin,
        y
      );
      y += 8;

      addSection("Overall Assessment");

      addLabel("Overall Score");
      addParagraph(`${review.overallScore ?? 0}/10`);

      addLabel("Assessment");
      addParagraph(scoreLabel);

      addLabel("Summary");
      addParagraph(review.summary || "No summary available.");

      addSection("Writing and Evaluation Scores");

      addLabel("Originality");
      addParagraph(`${(Number(review.authenticityScore) || 0) * 10}/100`);

      addLabel("Emotional Impact");
      addParagraph(
        `${(Number(review.emotionalImpactScore) || 0) * 10}/100`
      );

      addLabel("Writing");
      addParagraph(`${(Number(review.writingScore) || 0) * 10}/100`);

      addLabel("Storytelling");
      addParagraph(
        `${(Number(review.storytellingScore) || 0) * 10}/100`
      );

      addSection("Strengths");
      addList(review.strengths);

      addSection("Areas to Improve");
      addList(review.weaknesses);

      addSection("Grammar Review");
      addParagraph(review.grammarReview);

      addSection("Storytelling Analysis");
      addParagraph(review.storytellingReview);

      addSection("Authenticity");
      addParagraph(
        review.authenticityReview ||
          "Your essay appears authentic and reflects your own voice."
      );

      addSection("Emotional Impact");
      addParagraph(
        review.emotionalImpact ||
          "The essay creates a meaningful emotional connection."
      );

      addSection("Writing Quality");
      addParagraph(
        review.writingReview ||
          "The writing has been evaluated for clarity, grammar, sentence quality, and overall effectiveness."
      );

      addSection("Admissions Impact");
      addParagraph(review.admissionsImpact);

      addSection("Admissions Officer Perspective");
      addParagraph(
        review.admissionOfficerView ||
          "Overall this essay leaves a positive impression."
      );

      addSection("Revision Roadmap");
      addList(review.suggestions);

      addSection("Final Verdict");
      addParagraph(review.finalVerdict);

      addSection("Analyzed Essay");
      addParagraph(essay, {
        fontSize: 10,
        lineHeight: 5.2,
      });

      // --------------------------------------------------------
      // FOOTER / PAGE NUMBERS
      // --------------------------------------------------------

      const totalPages = pdf.getNumberOfPages();

      for (let page = 1; page <= totalPages; page += 1) {
        pdf.setPage(page);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(
          `EduBridgeAI Essay Intelligence Report | Page ${page} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 8,
          { align: "center" }
        );
      }

      pdf.save("EduBridgeAI-Essay-Intelligence-Complete.pdf");

      toast.success(
        "Complete essay review PDF exported successfully!"
      );
    } catch (error) {
      console.error("Essay PDF export error:", error);

      toast.error(
        error?.message ||
          "Unable to export the complete essay review PDF."
      );
    }
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ======================================================
          SIDEBAR
      ====================================================== */}

      <Sidebar />

      {/* ======================================================
          MAIN CONTENT
      ====================================================== */}

      <main className="ml-72 min-h-screen">

        {/* ====================================================
            HERO
        ==================================================== */}

        <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">

          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />

          <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-32 -top-20 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-16">

            <div className="max-w-4xl">

              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-bold text-blue-600 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400">

                <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />

                AI ESSAY INTELLIGENCE

              </div>

              <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">

                Turn your essay into

                <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">

                  admissions advantage.

                </span>

              </h1>

              <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">

                Get a deep AI-powered evaluation of
                your college essay — from storytelling
                and authenticity to admissions impact
                and the impression it may leave on an
                admissions reader.

              </p>

            </div>

          </div>

        </section>

        {/* ====================================================
            MAIN WORKSPACE
        ==================================================== */}

        <div className="mx-auto max-w-7xl px-6 py-10 lg:px-8">

          {/* ==================================================
              EDITOR
          ================================================== */}

          {!review && !loading && (

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">

              {/* ==================================================
                  ESSAY EDITOR
              ================================================== */}

              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">

                <div className="border-b border-slate-200 px-7 py-6 dark:border-slate-800">

                  <div className="flex flex-wrap items-center justify-between gap-4">

                    <div>

                      <div className="flex items-center gap-3">

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-xl dark:bg-blue-950/40">
                          ✍️
                        </div>

                        <div>

                          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                            Your Essay
                          </h2>

                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Paste your Common App personal
                            statement below.
                          </p>

                        </div>

                      </div>

                    </div>

                    <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold dark:bg-slate-800">
                      {wordCount} words
                    </div>

                  </div>

                </div>

                <div className="p-7">

                  <Textarea
                    value={essay}
                    onChange={(e) =>
                      setEssay(
                        e.target.value
                      )
                    }
                    placeholder="Start writing or paste your college essay here..."
                    className="min-h-[500px] resize-y rounded-2xl border-slate-200 bg-slate-50 p-6 text-base leading-8 dark:border-slate-700 dark:bg-slate-950"
                  />

                  <WordCountBar
                    count={wordCount}
                  />

                  <div className="mt-6 flex flex-col gap-4 sm:flex-row">

                    <Button
                      onClick={reviewEssay}
                      loading={loading}
                      disabled={
                        !essay.trim() ||
                        loading
                      }
                      className="h-14 flex-1 rounded-2xl text-base font-bold shadow-lg"
                    >
                      ✨ Analyze My Essay
                    </Button>

                    {essay && (
                      <button
                        type="button"
                        onClick={() =>
                          setEssay("")
                        }
                        className="h-14 rounded-2xl border border-slate-200 px-6 font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        Clear
                      </button>
                    )}

                  </div>

                </div>

              </div>

              {/* ==================================================
                  SIDE PANEL
              ================================================== */}

              <div className="space-y-5">

                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-2xl dark:bg-blue-950/50">
                    🧠
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                    What AI analyzes
                  </h3>

                  <div className="mt-5 space-y-3">

                    {[
                      ["🎯", "Admissions impact"],
                      ["✍️", "Writing & clarity"],
                      ["📖", "Storytelling"],
                      ["💎", "Authenticity"],
                      ["❤️", "Emotional impact"],
                      ["🚀", "Overall potential"],
                    ].map(
                      ([icon, text]) => (
                        <div
                          key={text}
                          className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800"
                        >
                          <span>
                            {icon}
                          </span>

                          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            {text}
                          </span>
                        </div>
                      )
                    )}

                  </div>

                </div>

                <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-xl dark:border-blue-900">

                  <div className="text-3xl">
                    💡
                  </div>

                  <h3 className="mt-4 text-xl font-bold">
                    Pro tip
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-blue-50">
                    Don't try to sound impressive.
                    The strongest essays reveal
                    something genuine, specific and
                    memorable about the person behind
                    the application.
                  </p>

                </div>

              </div>

            </div>

          )}

          {/* ====================================================
              LOADING
          ==================================================== */}

          {loading && (

            <div className="mx-auto max-w-4xl py-12">

              <AILoader
                title="Building your essay intelligence report..."
                subtitle="Analyzing storytelling, authenticity, grammar, emotional impact, admissions value and overall quality."
              />

            </div>

          )}

          {/* ====================================================
              RESULTS
          ==================================================== */}

          {review && !loading && (

            <div
              id="essay-report"
              className="space-y-8"
            >

              {/* ==================================================
                  RESULT HEADER
              ================================================== */}

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                <div>

                  <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-600 dark:bg-green-950/30 dark:text-green-400">

                    <span className="h-2 w-2 rounded-full bg-green-500" />

                    ANALYSIS COMPLETE

                  </div>

                  <h2 className="mt-4 text-3xl font-black text-slate-900 dark:text-white sm:text-4xl">
                    Your Essay Intelligence Report
                  </h2>

                  <p className="mt-2 text-slate-500 dark:text-slate-400">
                    Here's how your essay performs from
                    an admissions perspective.
                  </p>

                </div>

                <div className="flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={copyFeedback}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    📋 Copy Report
                  </button>

                  <button
                    type="button"
                    onClick={downloadPDF}
                    className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-400 dark:hover:bg-blue-950/50"
                  >
                    📄 Export PDF
                  </button>

                  <button
                    type="button"
                    onClick={resetReview}
                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-blue-700"
                  >
                    🔄 New Review
                  </button>

                </div>

              </div>

              {/* ==================================================
                  SCORE HERO
              ================================================== */}

              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 shadow-2xl sm:p-10">

                <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl" />

                <div className="relative grid items-center gap-10 lg:grid-cols-[auto_1fr]">

                  <ScoreRing
                    score={overallScore}
                    size={180}
                  />

                  <div className="text-white">

                    <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-100">
                      Overall Essay Score
                    </p>

                    <h3 className="mt-2 text-4xl font-black">
                      {scoreLabel}
                    </h3>

                    <p className="mt-4 max-w-3xl text-base leading-7 text-blue-50">
                      {review.summary ||
                        "Your essay has been evaluated across multiple dimensions of college admissions writing."}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">

                      <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                        ✨ AI Evaluated
                      </span>

                      <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                        🎓 Admissions Focused
                      </span>

                      <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold">
                        📊 Multi-Dimensional
                      </span>

                    </div>

                  </div>

                </div>

              </div>

              {/* ==================================================
                  SECTION NAVIGATION
              ================================================== */}

              <div className="sticky top-4 z-20 overflow-x-auto rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">

                <div className="flex min-w-max gap-2">

                  {[
                    ["overview", "📊 Overview"],
                    ["writing", "✍️ Writing"],
                    ["admissions", "🎓 Admissions"],
                    ["improve", "🚀 Improve"],
                  ].map(
                    ([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() =>
                          setActiveSection(
                            id
                          )
                        }
                        className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
                          activeSection === id
                            ? "bg-blue-600 text-white shadow"
                            : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}

                </div>

              </div>

              {/* ==================================================
                  OVERVIEW
              ================================================== */}

              {activeSection === "overview" && (

                <div className="space-y-8">

                  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">

                    <MetricCard
                      icon="💎"
                      title="Originality"
                      score={
                        Number(
                          review.authenticityScore
                        ) * 10
                      }
                      description="Authenticity & unique voice"
                    />

                    <MetricCard
                      icon="❤️"
                      title="Emotional Impact"
                      score={
                        Number(
                          review.emotionalImpactScore
                        ) * 10
                      }
                      description="Connection with the reader"
                    />

                    <MetricCard
                      icon="🎯"
                      title="Writing"
                      score={
                        Number(
                          review.writingScore
                        ) * 10
                      }
                      description="Writing quality & clarity"
                    />

                    <MetricCard
                      icon="📖"
                      title="Storytelling"
                      score={
                        Number(
                          review.storytellingScore
                        ) * 10
                      }
                      description="Narrative strength"
                    />

                  </div>

                  <ReviewCard
                    icon="📝"
                    title="Executive Summary"
                    subtitle="The most important takeaway from your review"
                    content={review.summary}
                    variant="blue"
                  />

                  <div className="grid gap-8 lg:grid-cols-2">

                    <ReviewCard
                      icon="💪"
                      title="Your Strengths"
                      subtitle="What your essay already does well"
                      content={
                        review.strengths
                      }
                      variant="green"
                    />

                    <ReviewCard
                      icon="🎯"
                      title="Areas to Improve"
                      subtitle="Where your essay can become stronger"
                      content={
                        review.weaknesses
                      }
                      variant="red"
                    />

                  </div>

                </div>

              )}

              {/* ==================================================
                  WRITING
              ================================================== */}

              {activeSection === "writing" && (

                <div className="space-y-8">

                  <div className="grid gap-8 lg:grid-cols-2">

                    <ReviewCard
                      icon="✍️"
                      title="Grammar Review"
                      subtitle="Sentence quality, grammar and mechanics"
                      content={
                        review.grammarReview
                      }
                      variant="default"
                    />

                    <ReviewCard
                      icon="📖"
                      title="Storytelling Analysis"
                      subtitle="Narrative structure and personal voice"
                      content={
                        review.storytellingReview
                      }
                      variant="purple"
                    />

                    <ReviewCard
                      icon="💎"
                      title="Authenticity"
                      subtitle="How authentic and distinctive your essay feels"
                      content={
                        review.authenticityReview ||
                        "Your essay appears authentic and reflects your own voice."
                      }
                      variant="blue"
                    />

                    <ReviewCard
                      icon="❤️"
                      title="Emotional Impact"
                      subtitle="The emotional connection created for the reader"
                      content={
                        review.emotionalImpact ||
                        "The essay creates a meaningful emotional connection."
                      }
                      variant="green"
                    />

                    <ReviewCard
                      icon="🎯"
                      title="Writing Quality"
                      subtitle="How clearly and effectively the writing communicates your ideas"
                      content={
                        review.writingReview ||
                        "The writing has been evaluated for clarity, grammar, sentence quality, and overall effectiveness."
                      }
                      variant="default"
                    />

                    <ReviewCard
                      icon="🧠"
                      title="Reader Perspective"
                      subtitle="How the essay may feel to an admissions reader"
                      content={
                        review.admissionOfficerView ||
                        "Overall this essay leaves a positive impression."
                      }
                      variant="purple"
                    />

                  </div>

                </div>

              )}

              {/* ==================================================
                  ADMISSIONS
              ================================================== */}

              {activeSection === "admissions" && (

                <div className="space-y-8">

                  <ReviewCard
                    icon="🎓"
                    title="Admissions Impact"
                    subtitle="How effectively the essay contributes to your application"
                    content={
                      review.admissionsImpact
                    }
                    variant="blue"
                  />

                  <ReviewCard
                    icon="👀"
                    title="Admissions Officer Perspective"
                    subtitle="The impression your essay could leave"
                    content={
                      review.admissionOfficerView ||
                      "Overall this essay leaves a positive impression."
                    }
                    variant="purple"
                  />

                  <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                    <div className="flex items-center gap-4">

                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-2xl text-white">
                        🎓
                      </div>

                      <div>

                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          What your essay communicates
                        </h3>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                          The qualities an admissions reader may take away.
                        </p>

                      </div>

                    </div>

                    <div className="mt-7 grid gap-4 sm:grid-cols-2">

                      {[
                        "Personal identity",
                        "Intellectual curiosity",
                        "Growth & reflection",
                        "Authentic voice",
                        "Personal values",
                        "Memorability",
                      ].map(
                        (item) => (
                          <div
                            key={item}
                            className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800"
                          >

                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950/40">
                              ✓
                            </span>

                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {item}
                            </span>

                          </div>
                        )
                      )}

                    </div>

                  </div>

                </div>

              )}

              {/* ==================================================
                  IMPROVE
              ================================================== */}

              {activeSection === "improve" && (

                <div className="space-y-8">

                  <ReviewCard
                    icon="🚀"
                    title="Revision Roadmap"
                    subtitle="The changes that can make the biggest difference"
                    content={
                      review.suggestions
                    }
                    variant="blue"
                  />

                  <ReviewCard
                    icon="🏁"
                    title="Final Verdict"
                    subtitle="The bottom line"
                    content={
                      review.finalVerdict
                    }
                    variant="green"
                  />

                  <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-8 text-white shadow-2xl">

                    <div className="flex items-start gap-5">

                      <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                        🧠
                      </div>

                      <div>

                        <h3 className="text-2xl font-bold">
                          The EduBridgeAI Strategy
                        </h3>

                        <p className="mt-4 max-w-3xl leading-8 text-slate-300">
                          Don't aim to make your essay
                          sound perfect. Aim to make it
                          unmistakably yours. Use the
                          feedback above to strengthen
                          specificity, reflection,
                          storytelling and personal voice.
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            window.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            });
                          }}
                          className="mt-6 rounded-xl bg-white px-6 py-3 font-bold text-slate-900 transition hover:bg-slate-100"
                        >
                          ✍️ Revise My Essay
                        </button>

                      </div>

                    </div>

                  </div>

                </div>

              )}

              {/* ==================================================
                  ORIGINAL ESSAY
              ================================================== */}

              <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                      📄 Analyzed Essay
                    </h3>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {wordCount} words analyzed
                    </p>

                  </div>

                  <button
                    type="button"
                    onClick={copyEssay}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    📋 Copy Essay
                  </button>

                </div>

                <div className="mt-6 rounded-2xl bg-slate-50 p-6 dark:bg-slate-800">

                  <p className="whitespace-pre-wrap leading-8 text-slate-700 dark:text-slate-300">
                    {essay}
                  </p>

                </div>

              </div>

              {/* ==================================================
                  BOTTOM CTA
              ================================================== */}

              <div className="rounded-3xl border border-blue-200 bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-8 text-center dark:border-blue-900 dark:from-blue-950/30 dark:via-indigo-950/30 dark:to-purple-950/30">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-lg">
                  🚀
                </div>

                <h3 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
                  Ready to make it stronger?
                </h3>

                <p className="mx-auto mt-3 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">
                  Revise your essay using the feedback,
                  then run another analysis. The goal
                  isn't simply a higher score — it's a
                  more authentic, memorable and
                  compelling story.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSection(
                      "improve"
                    );

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="mt-6 rounded-2xl bg-blue-600 px-7 py-3 font-bold text-white shadow-lg transition hover:bg-blue-700"
                >
                  🚀 View Revision Strategy
                </button>

              </div>

            </div>

          )}

        </div>

      </main>

    </div>
  );
}
