import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import Sidebar from "../components/sidebar/Sidebar";
import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import { saveUniversityComparison } from "../services/universityComparisonService";

import API_BASE_URL from "../config";
import jsPDF from "jspdf";
function UniversityComparisonLoader() {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/70 px-6 backdrop-blur-md">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white p-8 text-center shadow-2xl dark:bg-slate-900">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-indigo-500/30">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 rounded-full border-4 border-white/30" />
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-white border-r-white" />
            <div className="absolute inset-2 flex items-center justify-center rounded-full bg-white/10 text-xl">
              ⚖️
            </div>
          </div>
        </div>

        <h2 className="mt-7 text-2xl font-black text-slate-900 dark:text-white">
          Comparing your universities
        </h2>

        <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
          EduBridgeAI is analyzing academics, affordability, computer science, research, career opportunities and your personal fit.
        </p>

        <div className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-blue-600 dark:text-blue-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
          <span>AI decision analysis in progress</span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-purple-500 [animation-delay:200ms]" />
        </div>
      </div>
    </div>
  );
}

const UNIVERSITIES = [
  {
    name: "MIT",
    location: "Cambridge, Massachusetts",
    type: "Private",
    focus: "Engineering • Computer Science • Research",
    icon: "🔬",
    color: "blue",
  },
  {
    name: "Harvard",
    location: "Cambridge, Massachusetts",
    type: "Private",
    focus: "Liberal Arts • Research • Leadership",
    icon: "🎓",
    color: "red",
  },
  {
    name: "Stanford",
    location: "Stanford, California",
    type: "Private",
    focus: "Technology • Entrepreneurship • Research",
    icon: "🚀",
    color: "orange",
  },
  {
    name: "Princeton",
    location: "Princeton, New Jersey",
    type: "Private",
    focus: "Undergraduate Education • Research",
    icon: "🏛️",
    color: "amber",
  },
  {
    name: "Cornell",
    location: "Ithaca, New York",
    type: "Private",
    focus: "Engineering • CS • Interdisciplinary Study",
    icon: "🌿",
    color: "red",
  },
  {
    name: "UIUC",
    location: "Urbana-Champaign, Illinois",
    type: "Public",
    focus: "Computer Science • Engineering • Research",
    icon: "💻",
    color: "orange",
  },
  {
    name: "Georgia Tech",
    location: "Atlanta, Georgia",
    type: "Public",
    focus: "Engineering • Computing • Technology",
    icon: "⚙️",
    color: "yellow",
  },
];

const COMPARISON_FIELDS = [
  {
    key: "acceptanceRate",
    label: "Admission Selectivity",
    icon: "🎯",
    description: "Overall undergraduate admission selectivity.",
  },
  {
    key: "satRange",
    label: "SAT Range",
    icon: "📚",
    description: "Typical SAT range for admitted students.",
  },
  {
    key: "tuition",
    label: "Annual Tuition",
    icon: "💰",
    description: "Approximate annual undergraduate tuition.",
  },
  {
    key: "computerScience",
    label: "Computer Science",
    icon: "💻",
    description: "Strength and opportunities in computer science.",
  },
  {
    key: "research",
    label: "Research",
    icon: "🔬",
    description:
      "Undergraduate research environment and opportunities.",
  },
  {
    key: "entrepreneurship",
    label: "Entrepreneurship",
    icon: "🚀",
    description:
      "Startup ecosystem and entrepreneurial opportunities.",
  },
  {
    key: "campusCulture",
    label: "Campus Culture",
    icon: "🏫",
    description:
      "General student experience and campus environment.",
  },
  {
    key: "careerOutcomes",
    label: "Career Outcomes",
    icon: "📈",
    description:
      "Internships, recruiting and post-graduation opportunities.",
  },
  {
    key: "financialAid",
    label: "Financial Aid",
    icon: "💵",
    description:
      "Financial aid and affordability considerations.",
  },
];

function getUniversity(name) {
  return UNIVERSITIES.find(
    (university) => university.name === name
  );
}

function clampScore(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, Math.min(100, Math.round(number)));
}

function scoreLabel(score) {
  if (score >= 90) return "Exceptional fit";
  if (score >= 80) return "Excellent fit";
  if (score >= 70) return "Strong fit";
  if (score >= 60) return "Good fit";
  if (score >= 50) return "Moderate fit";
  return "Lower fit";
}

function ScoreRing({ score, accent = "blue" }) {
  const safeScore = clampScore(score);

  const accentClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    purple: "text-purple-600 dark:text-purple-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
  };

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 120 120"
      >
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-200 dark:text-slate-700"
        />

        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${safeScore * 3.14} 314`}
          className={
            accentClasses[accent] || accentClasses.blue
          }
        />
      </svg>

      <div className="relative text-center">
        <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
          {safeScore}
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          / 100
        </div>
      </div>
    </div>
  );
}

function UniversityHeader({ university, accent = "blue" }) {
  const accentClasses = {
    blue: "from-blue-500 to-indigo-600",
    purple: "from-purple-500 to-indigo-600",
  };

  return (
    <div
      className={`rounded-[1.5rem] bg-gradient-to-br ${
        accentClasses[accent] || accentClasses.blue
      } p-6 text-white shadow-lg`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl backdrop-blur">
          {university?.icon || "🏛️"}
        </div>

        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur">
          {university?.type || "University"}
        </span>
      </div>

      <h3 className="mt-5 text-2xl font-extrabold">
        {university?.name}
      </h3>

      <p className="mt-1 text-sm text-white/80">
        {university?.location}
      </p>

      <p className="mt-4 text-sm leading-6 text-white/90">
        {university?.focus}
      </p>
    </div>
  );
}

function ComparisonRow({
  field,
  left,
  right,
  comparison,
}) {
  const leftValue =
    comparison?.comparison?.[field.key]?.[left] ||
    "Not available";

  const rightValue =
    comparison?.comparison?.[field.key]?.[right] ||
    "Not available";

  return (
    <div className="grid grid-cols-1 border-b border-slate-200 last:border-0 dark:border-slate-800 md:grid-cols-[1.1fr_1fr_1fr]">
      <div className="p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
            {field.icon}
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white">
              {field.label}
            </h4>

            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              {field.description}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 p-5 text-sm leading-6 text-slate-700 dark:border-slate-800 dark:text-slate-300 md:border-l md:border-t-0">
        {leftValue}
      </div>

      <div className="border-t border-slate-100 p-5 text-sm leading-6 text-slate-700 dark:border-slate-800 dark:text-slate-300 md:border-l md:border-t-0">
        {rightValue}
      </div>
    </div>
  );
}

function InsightList({
  title,
  items,
  icon,
  emptyText,
}) {
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <div>
      <h4 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
        <span>{icon}</span>
        {title}
      </h4>

      <div className="mt-4 space-y-3">
        {safeItems.length > 0 ? (
          safeItems.map((item, index) => (
            <div
              key={`${title}-${index}`}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300"
            >
              {item}
            </div>
          ))
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {emptyText}
          </p>
        )}
      </div>
    </div>
  );
}

function NextStep({ number, children }) {
  return (
    <div className="flex gap-4">
      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 font-bold text-white shadow-md">
        {number}
      </div>

      <p className="pt-1 text-sm leading-7 text-slate-700 dark:text-slate-300">
        {children}
      </p>
    </div>
  );
}

export default function UniversityCompare() {
  const resultRef = useRef(null);

  const [profile, setProfile] = useState(null);

  const [left, setLeft] = useState("MIT");
  const [right, setRight] = useState("Stanford");

  const [comparison, setComparison] = useState(null);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingComparison, setLoadingComparison] =
    useState(false);

  const [error, setError] = useState("");

  const [hasCompared, setHasCompared] = useState(false);

  // Prevent duplicate requests from rapid clicks or repeated UI events.
  const comparisonRequestInFlight = useRef(false);

  const leftUniversity = useMemo(
    () => getUniversity(left),
    [left]
  );

  const rightUniversity = useMemo(
    () => getUniversity(right),
    [right]
  );

  const leftScore = clampScore(
    comparison?.fitScore?.[left]
  );

  const rightScore = clampScore(
    comparison?.fitScore?.[right]
  );

  const winner =
    comparison?.winner ||
    (leftScore > rightScore
      ? left
      : rightScore > leftScore
      ? right
      : "It's a tie");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      setLoadingProfile(true);

      if (!auth.currentUser) {
        setProfile(null);
        return;
      }

      const data = await getProfile(
        auth.currentUser.uid
      );

      setProfile(data || null);
    } catch (err) {
      console.error(
        "Profile loading error:",
        err
      );

      toast.error(
        "Unable to load your profile."
      );
    } finally {
      setLoadingProfile(false);
    }
  }

  async function compareUniversities() {
    // Prevent duplicate Gemini/API requests.
    if (comparisonRequestInFlight.current) {
      return;
    }

    if (left === right) {
      toast.error(
        "Please select two different universities."
      );

      return;
    }

    comparisonRequestInFlight.current = true;

    try {
      setLoadingComparison(true);
      setError("");

      const response = await axios.post(
        `${API_BASE_URL}/university-comparison`,
        {
          uid: auth.currentUser?.uid || null,
          university1: left,
          university2: right,
          profile: profile || {},
        },
        {
          // Gemini can occasionally take longer than one minute.
          timeout: 90000,
        }
      );

      console.log(
        "🔥 UNIVERSITY COMPARISON BACKEND RESPONSE:",
        response.data
      );

      console.log(
        "🔥 response.data.comparison:",
        response.data?.comparison
      );

      console.log(
        "🔥 response.data.fitScore:",
        response.data?.fitScore
      );

      if (!response.data) {
        throw new Error(
          "The comparison service returned no data."
        );
      }

      if (
        !response.data.comparison ||
        !response.data.fitScore
      ) {
        throw new Error(
          "The AI returned an incomplete comparison. Please try again."
        );
      }

      setComparison(response.data);
      setHasCompared(true);

      if (auth.currentUser) {
        try {
          await saveUniversityComparison(
            auth.currentUser.uid,
            {
              university1: left,
              university2: right,
              profile: profile || {},
              ...response.data,
            }
          );
        } catch (saveError) {
          console.error(
            "Comparison save error:",
            saveError
          );

          toast.error(
            "Comparison generated, but we couldn't save it."
          );
        }
      }

      toast.success(
        "AI comparison generated successfully."
      );

      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 250);
    } catch (err) {
      console.error(
        "University comparison error:",
        err
      );

      const message =
        err.response?.data?.error ||
        err.message ||
        "Unable to generate the comparison.";

      setError(message);

      toast.error(message);
    } finally {
      comparisonRequestInFlight.current = false;
      setLoadingComparison(false);
    }
  }

  async function copyComparison() {
    if (!comparison) {
      toast.error(
        "There is no comparison to copy."
      );

      return;
    }

    try {
      const text = `
EduBridgeAI University Comparison

${left} vs ${right}

Winner:
${winner}

${left} Fit Score: ${leftScore}/100
${right} Fit Score: ${rightScore}/100

Recommendation:
${comparison.recommendation || "Not available"}

${left} Best For:
${comparison.bestFor?.[left] || "Not available"}

${right} Best For:
${comparison.bestFor?.[right] || "Not available"}
      `.trim();

      await navigator.clipboard.writeText(text);

      toast.success(
        "Comparison copied to clipboard."
      );
    } catch (err) {
      console.error(err);

      toast.error(
        "Unable to copy the comparison."
      );
    }
  }

  async function downloadPDF() {
    if (!comparison) {
      toast.error(
        "There is no comparison to export."
      );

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

      const margin = 15;
      const contentWidth = pageWidth - margin * 2;
      const bottomMargin = 18;

      let cursorY = 18;

      const safeText = (value, fallback = "Not available") => {
        if (value === undefined || value === null) {
          return fallback;
        }

        const textValue = String(value).trim();

        return textValue || fallback;
      };

      const addPage = () => {
        pdf.addPage();
        cursorY = 18;
      };

      const ensureSpace = (height = 8) => {
        if (
          cursorY + height >
          pageHeight - bottomMargin
        ) {
          addPage();
          return true;
        }

        return false;
      };

      const writeWrapped = (
        value,
        {
          fontSize = 10,
          fontStyle = "normal",
          color = [55, 65, 81],
          lineHeight = 5,
          spacingAfter = 4,
          indent = 0,
        } = {}
      ) => {
        const textValue = safeText(value, "");

        if (!textValue) {
          return;
        }

        const lines = pdf.splitTextToSize(
          textValue,
          contentWidth - indent
        );

        pdf.setFont("helvetica", fontStyle);
        pdf.setFontSize(fontSize);
        pdf.setTextColor(
          color[0],
          color[1],
          color[2]
        );

        for (const line of lines) {
          if (
            cursorY + lineHeight >
            pageHeight - bottomMargin
          ) {
            addPage();

            pdf.setFont("helvetica", fontStyle);
            pdf.setFontSize(fontSize);
            pdf.setTextColor(
              color[0],
              color[1],
              color[2]
            );
          }

          pdf.text(
            line,
            margin + indent,
            cursorY
          );

          cursorY += lineHeight;
        }

        cursorY += spacingAfter;
      };

      const writeHeading = (value) => {
        ensureSpace(16);

        cursorY += 2;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(15);
        pdf.setTextColor(30, 41, 59);

        pdf.text(
          safeText(value, ""),
          margin,
          cursorY
        );

        cursorY += 7;
      };

      const writeBulletList = (items) => {
        const list =
          Array.isArray(items)
            ? items
            : [];

        if (list.length === 0) {
          writeWrapped(
            "No information available.",
            {
              fontSize: 10,
              color: [100, 116, 139],
            }
          );

          return;
        }

        list.forEach((item) => {
          const value = safeText(item, "");

          if (!value) {
            return;
          }

          const bulletWidth = 6;
          const lines = pdf.splitTextToSize(
            value,
            contentWidth - bulletWidth
          );

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(10);
          pdf.setTextColor(
            55,
            65,
            81
          );

          lines.forEach((line, lineIndex) => {
            if (
              cursorY + 5 >
              pageHeight - bottomMargin
            ) {
              addPage();

              pdf.setFont("helvetica", "normal");
              pdf.setFontSize(10);
              pdf.setTextColor(
                55,
                65,
                81
              );
            }

            if (lineIndex === 0) {
              pdf.setFont(
                "helvetica",
                "bold"
              );

              pdf.text(
                "•",
                margin,
                cursorY
              );

              pdf.setFont(
                "helvetica",
                "normal"
              );
            }

            pdf.text(
              line,
              margin + bulletWidth,
              cursorY
            );

            cursorY += 5;
          });

          cursorY += 2;
        });
      };

      const writeInfoBox = (label, value) => {
        const boxHeight = 23;

        ensureSpace(boxHeight + 4);

        pdf.setFillColor(
          248,
          250,
          252
        );

        pdf.setDrawColor(
          226,
          232,
          240
        );

        pdf.roundedRect(
          margin,
          cursorY,
          contentWidth,
          boxHeight,
          3,
          3,
          "FD"
        );

        pdf.setFont(
          "helvetica",
          "bold"
        );

        pdf.setFontSize(8);
        pdf.setTextColor(
          100,
          116,
          139
        );

        pdf.text(
          label.toUpperCase(),
          margin + 5,
          cursorY + 7
        );

        pdf.setFont(
          "helvetica",
          "normal"
        );

        pdf.setFontSize(10);
        pdf.setTextColor(
          30,
          41,
          59
        );

        const valueLines =
          pdf.splitTextToSize(
            safeText(value),
            contentWidth - 10
          );

        pdf.text(
          valueLines.slice(0, 2),
          margin + 5,
          cursorY + 14
        );

        cursorY += boxHeight + 6;
      };

      const addPageNumbers = () => {
        const totalPages =
          pdf.getNumberOfPages();

        for (
          let page = 1;
          page <= totalPages;
          page += 1
        ) {
          pdf.setPage(page);

          pdf.setFont(
            "helvetica",
            "normal"
          );

          pdf.setFontSize(8);
          pdf.setTextColor(
            120,
            120,
            120
          );

          pdf.text(
            `EduBridgeAI • University Comparison • Page ${page} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 8,
            {
              align: "center",
            }
          );
        }
      };

      // ----------------------------------------------------------
      // TITLE
      // ----------------------------------------------------------

      pdf.setFont(
        "helvetica",
        "bold"
      );

      pdf.setFontSize(22);
      pdf.setTextColor(
        30,
        64,
        175
      );

      pdf.text(
        "EduBridgeAI University Comparison",
        margin,
        cursorY
      );

      cursorY += 9;

      pdf.setDrawColor(
        203,
        213,
        225
      );

      pdf.line(
        margin,
        cursorY,
        pageWidth - margin,
        cursorY
      );

      cursorY += 8;

      writeWrapped(
        `${left} vs ${right}`,
        {
          fontSize: 14,
          fontStyle: "bold",
          color: [30, 41, 59],
          spacingAfter: 3,
        }
      );

      writeWrapped(
        `Generated on ${new Date().toLocaleString()}`,
        {
          fontSize: 8.5,
          color: [100, 116, 139],
          spacingAfter: 7,
        }
      );

      writeWrapped(
        "Personalized university comparison based on the student profile and the factors analyzed by EduBridgeAI.",
        {
          fontSize: 10,
          color: [71, 85, 105],
          lineHeight: 5,
          spacingAfter: 7,
        }
      );

      // ----------------------------------------------------------
      // PROFILE / TARGET
      // ----------------------------------------------------------

      writeHeading(
        "University & Profile Overview"
      );

      writeInfoBox(
        "University 1",
        `${left} — ${safeText(
          leftUniversity?.location
        )}`
      );

      writeInfoBox(
        "University 2",
        `${right} — ${safeText(
          rightUniversity?.location
        )}`
      );

      writeInfoBox(
        "Student Profile",
        profile
          ? "Personalized comparison"
          : "General comparison"
      );

      // ----------------------------------------------------------
      // FIT SCORES
      // ----------------------------------------------------------

      writeHeading(
        "Personalized Fit Scores"
      );

      ensureSpace(45);

      const gap = 6;
      const boxWidth =
        (contentWidth - gap) / 2;
      const boxHeight = 34;

      [
        [left, leftScore, [37, 99, 235]],
        [right, rightScore, [124, 58, 237]],
      ].forEach(
        ([name, score, rgb], index) => {
          const x =
            margin +
            index *
              (boxWidth + gap);

          pdf.setFillColor(
            248,
            250,
            252
          );

          pdf.setDrawColor(
            226,
            232,
            240
          );

          pdf.roundedRect(
            x,
            cursorY,
            boxWidth,
            boxHeight,
            3,
            3,
            "FD"
          );

          pdf.setFont(
            "helvetica",
            "bold"
          );

          pdf.setFontSize(9);
          pdf.setTextColor(
            71,
            85,
            105
          );

          pdf.text(
            name,
            x + 5,
            cursorY + 8
          );

          pdf.setFont(
            "helvetica",
            "bold"
          );

          pdf.setFontSize(18);
          pdf.setTextColor(
            rgb[0],
            rgb[1],
            rgb[2]
          );

          pdf.text(
            `${score}/100`,
            x + 5,
            cursorY + 20
          );

          pdf.setFont(
            "helvetica",
            "normal"
          );

          pdf.setFontSize(8);
          pdf.setTextColor(
            100,
            116,
            139
          );

          pdf.text(
            scoreLabel(score),
            x + 5,
            cursorY + 28
          );
        }
      );

      cursorY +=
        boxHeight + 8;

      // ----------------------------------------------------------
      // WINNER / DECISION
      // ----------------------------------------------------------

      writeHeading(
        "AI Decision"
      );

      writeInfoBox(
        "Recommended Choice",
        winner
      );

      writeWrapped(
        winner === "It's a tie"
          ? "Both universities appear similarly aligned with the factors considered in this comparison."
          : `${winner} currently has the stronger personalized fit score based on the profile and criteria analyzed by EduBridgeAI.`,
        {
          fontSize: 10,
          color: [71, 85, 105],
          lineHeight: 5.2,
          spacingAfter: 5,
        }
      );

      // ----------------------------------------------------------
      // SIDE-BY-SIDE COMPARISON
      // ----------------------------------------------------------

      writeHeading(
        "Side-by-Side Analysis"
      );

      COMPARISON_FIELDS.forEach(
        (field) => {
          const leftValue =
            comparison?.comparison?.[
              field.key
            ]?.[left] ||
            "Not available";

          const rightValue =
            comparison?.comparison?.[
              field.key
            ]?.[right] ||
            "Not available";

          ensureSpace(30);

          pdf.setFillColor(
            248,
            250,
            252
          );

          pdf.setDrawColor(
            226,
            232,
            240
          );

          const fieldTitle =
            safeText(
              field.label
            );

          const leftLines =
            pdf.splitTextToSize(
              safeText(leftValue),
              boxWidth - 10
            );

          const rightLines =
            pdf.splitTextToSize(
              safeText(rightValue),
              boxWidth - 10
            );

          const titleLines =
            pdf.splitTextToSize(
              safeText(fieldTitle),
              contentWidth - 10
            );

          const rowsHeight =
            7 +
            titleLines.length * 4.5 +
            Math.max(
              leftLines.length,
              rightLines.length
            ) *
              4.8 +
            8;

          if (
            cursorY + rowsHeight >
            pageHeight - bottomMargin
          ) {
            addPage();
          }

          pdf.roundedRect(
            margin,
            cursorY,
            contentWidth,
            rowsHeight,
            3,
            3,
            "FD"
          );

          pdf.setFont(
            "helvetica",
            "bold"
          );

          pdf.setFontSize(10);
          pdf.setTextColor(
            30,
            41,
            59
          );

          pdf.text(
            titleLines,
            margin + 5,
            cursorY + 7
          );

          const valuesStartY =
            cursorY +
            7 +
            titleLines.length *
              4.5 +
            2;

          pdf.setFont(
            "helvetica",
            "bold"
          );

          pdf.setFontSize(7.5);
          pdf.setTextColor(
            37,
            99,
            235
          );

          pdf.text(
            left,
            margin + 5,
            valuesStartY
          );

          pdf.setFont(
            "helvetica",
            "bold"
          );

          pdf.setFontSize(7.5);
          pdf.setTextColor(
            124,
            58,
            237
          );

          pdf.text(
            right,
            margin +
              boxWidth +
              gap +
              5,
            valuesStartY
          );

          pdf.setFont(
            "helvetica",
            "normal"
          );

          pdf.setFontSize(8.5);
          pdf.setTextColor(
            71,
            85,
            105
          );

          leftLines.forEach(
            (line, index) => {
              pdf.text(
                line,
                margin + 5,
                valuesStartY +
                  5 +
                  index * 4.8
              );
            }
          );

          rightLines.forEach(
            (line, index) => {
              pdf.text(
                line,
                margin +
                  boxWidth +
                  gap +
                  5,
                valuesStartY +
                  5 +
                  index * 4.8
              );
            }
          );

          cursorY +=
            rowsHeight + 5;
        }
      );

      // ----------------------------------------------------------
      // ADVANTAGES
      // ----------------------------------------------------------

      writeHeading(
        "Advantages"
      );

      writeWrapped(
        left,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [37, 99, 235],
          spacingAfter: 2,
        }
      );

      writeBulletList(
        comparison.pros?.[left]
      );

      writeWrapped(
        right,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [124, 58, 237],
          spacingAfter: 2,
        }
      );

      writeBulletList(
        comparison.pros?.[right]
      );

      // ----------------------------------------------------------
      // TRADE-OFFS
      // ----------------------------------------------------------

      writeHeading(
        "Trade-offs"
      );

      writeWrapped(
        left,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [37, 99, 235],
          spacingAfter: 2,
        }
      );

      writeBulletList(
        comparison.cons?.[left]
      );

      writeWrapped(
        right,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [124, 58, 237],
          spacingAfter: 2,
        }
      );

      writeBulletList(
        comparison.cons?.[right]
      );

      // ----------------------------------------------------------
      // BEST FOR
      // ----------------------------------------------------------

      writeHeading(
        "Who Is Each University Best For?"
      );

      writeWrapped(
        left,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [37, 99, 235],
          spacingAfter: 2,
        }
      );

      writeWrapped(
        comparison.bestFor?.[left],
        {
          fontSize: 10,
          color: [71, 85, 105],
          lineHeight: 5.2,
        }
      );

      writeWrapped(
        right,
        {
          fontSize: 11,
          fontStyle: "bold",
          color: [124, 58, 237],
          spacingAfter: 2,
        }
      );

      writeWrapped(
        comparison.bestFor?.[right],
        {
          fontSize: 10,
          color: [71, 85, 105],
          lineHeight: 5.2,
        }
      );

      // ----------------------------------------------------------
      // PERSONALIZED RECOMMENDATION
      // ----------------------------------------------------------

      writeHeading(
        "Personalized AI Recommendation"
      );

      writeWrapped(
        comparison.recommendation,
        {
          fontSize: 10.5,
          color: [55, 65, 81],
          lineHeight: 5.4,
          spacingAfter: 6,
        }
      );

      // ----------------------------------------------------------
      // DECISION SUMMARY
      // ----------------------------------------------------------

      writeHeading(
        "Decision Summary"
      );

      writeInfoBox(
        "Higher Fit",
        winner
      );

      writeInfoBox(
        "Score Gap",
        `${Math.abs(
          leftScore - rightScore
        )} points`
      );

      writeInfoBox(
        "Profile Analysis",
        profile
          ? "Personalized"
          : "General"
      );

      writeInfoBox(
        "Decision Confidence",
        Math.abs(
          leftScore - rightScore
        ) >= 15
          ? "Clear"
          : Math.abs(
                leftScore - rightScore
              ) >= 7
          ? "Moderate"
          : "Close"
      );

      // ----------------------------------------------------------
      // NEXT STEPS
      // ----------------------------------------------------------

      writeHeading(
        "Recommended Next Steps"
      );

      [
        "Verify tuition, financial aid and scholarship information on each university's official website.",
        "Compare the undergraduate Computer Science curriculum and research opportunities.",
        "Review internship, recruiting and career opportunities for your intended field.",
        "Add both universities to your application strategy rather than treating the AI recommendation as a guaranteed admission prediction.",
        "Revisit this comparison as your grades, test scores and goals change.",
      ].forEach(
        (step) => {
          writeBulletList([step]);
        }
      );

      // ----------------------------------------------------------
      // PRINCIPLE
      // ----------------------------------------------------------

      writeHeading(
        "EduBridgeAI Principle"
      );

      writeWrapped(
        "A university with a higher global ranking isn't automatically the better choice for you. Academic interests, affordability, research access, campus environment and career goals can dramatically change the decision.",
        {
          fontSize: 10,
          color: [71, 85, 105],
          lineHeight: 5.2,
          spacingAfter: 4,
        }
      );

      writeWrapped(
        "Optimize for your personal fit—not someone else's definition of prestige.",
        {
          fontSize: 10,
          fontStyle: "bold",
          color: [30, 64, 175],
          lineHeight: 5.2,
          spacingAfter: 6,
        }
      );

      // ----------------------------------------------------------
      // DISCLAIMER
      // ----------------------------------------------------------

      writeHeading(
        "Important Information"
      );

      writeWrapped(
        "AI-generated comparisons are decision-support tools, not admissions guarantees. University statistics, tuition, admission policies, financial aid and program offerings can change. Verify important information through official university sources before making application or enrollment decisions.",
        {
          fontSize: 9,
          color: [100, 116, 139],
          lineHeight: 4.8,
          spacingAfter: 4,
        }
      );

      addPageNumbers();

      pdf.save(
        `EduBridgeAI-${left}-vs-${right}-Complete-Comparison.pdf`
      );

      toast.success(
        "Complete university comparison PDF exported successfully."
      );
    } catch (err) {
      console.error(
        "University comparison PDF export error:",
        err
      );

      toast.error(
        err?.message ||
          "Unable to export the complete PDF."
      );
    }
  }

    function resetComparison() {
    setComparison(null);
    setError("");
    setHasCompared(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  if (loadingProfile) {
    return (
      <>
        <Sidebar />

        <main className="ml-72 flex min-h-screen items-center justify-center bg-slate-100 px-6 dark:bg-slate-950">
          <div className="text-center">
            <div className="mx-auto h-16 w-16 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-500" />

            <h1 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
              Preparing your comparison workspace
            </h1>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Loading your admissions profile...
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Sidebar />

      {loadingComparison && <UniversityComparisonLoader />}

      <main className="ml-72 min-h-screen bg-slate-100 px-6 py-8 transition-colors duration-300 dark:bg-slate-950 lg:px-10">
        <div className="mx-auto max-w-7xl">

          {/* =====================================================
              HERO
          ===================================================== */}

          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 text-white shadow-2xl lg:p-10">

            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">

              <div>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
                  AI Decision Intelligence
                </div>

                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
                  University Comparison
                </h1>

                <p className="mt-4 max-w-3xl text-base leading-7 text-blue-100 sm:text-lg">
                  Compare universities using your academic
                  profile, career goals, financial priorities
                  and interests—not just rankings.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">

                  <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 backdrop-blur-md">
                    <p className="text-xs font-medium text-blue-100">
                      Universities
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {UNIVERSITIES.length}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 backdrop-blur-md">
                    <p className="text-xs font-medium text-blue-100">
                      Comparison
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {hasCompared
                        ? "Ready"
                        : "Not started"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 backdrop-blur-md">
                    <p className="text-xs font-medium text-blue-100">
                      Profile
                    </p>

                    <p className="mt-1 text-xl font-bold">
                      {profile
                        ? "Personalized"
                        : "Basic"}
                    </p>
                  </div>

                </div>
              </div>

              {comparison && (
                <div className="flex flex-shrink-0 flex-col gap-3">
                  <button
                    onClick={resetComparison}
                    className="rounded-2xl bg-white px-6 py-3.5 font-bold text-blue-700 shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:scale-95"
                  >
                    ← New comparison
                  </button>
                </div>
              )}

            </div>
          </section>

          {/* =====================================================
              SELECTOR
          ===================================================== */}

          <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:p-8">

            <div className="flex flex-col gap-2">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Build your comparison
              </h2>

              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                Select two universities and EduBridgeAI
                will generate a personalized decision
                analysis.
              </p>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-end">

              {/* LEFT */}

              <div>
                <label className="mb-3 block text-sm font-bold text-slate-700 dark:text-slate-300">
                  University 1
                </label>

                <select
                  value={left}
                  onChange={(e) => {
                    setLeft(e.target.value);
                    setError("");
                  }}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {UNIVERSITIES.map(
                    (university) => (
                      <option
                        key={university.name}
                        value={university.name}
                      >
                        {university.name} —{" "}
                        {university.location}
                      </option>
                    )
                  )}
                </select>

                <div className="mt-3 flex items-center gap-3 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/20">
                  <span className="text-2xl">
                    {leftUniversity?.icon}
                  </span>

                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {leftUniversity?.name}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {leftUniversity?.focus}
                    </p>
                  </div>
                </div>
              </div>

              {/* VS */}

              <div className="flex justify-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-slate-900 text-sm font-extrabold text-white shadow-xl dark:border-slate-900">
                  VS
                </div>
              </div>

              {/* RIGHT */}

              <div>
                <label className="mb-3 block text-sm font-bold text-slate-700 dark:text-slate-300">
                  University 2
                </label>

                <select
                  value={right}
                  onChange={(e) => {
                    setRight(e.target.value);
                    setError("");
                  }}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {UNIVERSITIES.map(
                    (university) => (
                      <option
                        key={university.name}
                        value={university.name}
                      >
                        {university.name} —{" "}
                        {university.location}
                      </option>
                    )
                  )}
                </select>

                <div className="mt-3 flex items-center gap-3 rounded-2xl bg-purple-50 p-4 dark:bg-purple-950/20">
                  <span className="text-2xl">
                    {rightUniversity?.icon}
                  </span>

                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {rightUniversity?.name}
                    </p>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rightUniversity?.focus}
                    </p>
                  </div>
                </div>
              </div>

            </div>

            {!profile && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
                <p className="text-sm leading-6 text-amber-800 dark:text-amber-300">
                  💡 Your profile isn't available, so this
                  comparison will use general undergraduate
                  considerations instead of fully
                  personalized fit analysis.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-900/40 dark:bg-red-950/20">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-bold text-red-800 dark:text-red-300">
                      Comparison couldn't be generated
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-red-700 dark:text-red-400">
                      {error}
                    </p>
                  </div>

                  <button
                    onClick={compareUniversities}
                    disabled={loadingComparison}
                    className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}

            <button
              onClick={compareUniversities}
              disabled={
                loadingComparison ||
                left === right
              }
              className="mt-7 w-full rounded-2xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loadingComparison
                ? "AI is analyzing both universities..."
                : `Compare ${left} vs ${right}`}
            </button>
          </section>

          {/* =====================================================
              EMPTY STATE
          ===================================================== */}

          {!comparison && !loadingComparison && (
            <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white px-6 py-20 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-50 text-5xl dark:bg-blue-950/30">
                🏛️
              </div>

              <h2 className="mt-7 text-3xl font-extrabold text-slate-900 dark:text-white">
                Make a smarter university decision
              </h2>

              <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-500 dark:text-slate-400">
                EduBridgeAI evaluates academics, admission
                difficulty, computer science strength,
                research, career opportunities,
                affordability and your personal profile to
                help you understand which university may be
                the stronger fit.
              </p>

              <div className="mx-auto mt-8 grid max-w-4xl gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">

                {[
                  ["🎯", "Admission fit"],
                  ["💻", "CS strength"],
                  ["💰", "Affordability"],
                  ["🚀", "Career potential"],
                ].map(([icon, title]) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-700 dark:bg-slate-800/60"
                  >
                    <div className="text-2xl">
                      {icon}
                    </div>

                    <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                      {title}
                    </p>
                  </div>
                ))}

              </div>
            </section>
          )}

          {/* =====================================================
              RESULTS
          ===================================================== */}

          {comparison && (
            <div
              ref={resultRef}
              id="university-report"
              className="mt-8 space-y-8"
            >

              {/* RESULT HEADER */}

              <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:p-8">

                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      AI analysis complete
                    </div>

                    <h2 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
                      {left} vs {right}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      Personalized comparison generated
                      for your admissions profile.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">

                    <button
                      onClick={copyComparison}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      📋 Copy
                    </button>

                    <button
                      onClick={downloadPDF}
                      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                    >
                      📄 Export PDF
                    </button>

                    <button
                      onClick={compareUniversities}
                      disabled={loadingComparison}
                      className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
                    >
                      ↻ Regenerate
                    </button>

                  </div>
                </div>
              </section>

              {/* UNIVERSITY CARDS */}

              <section className="grid gap-8 lg:grid-cols-2">

                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                  <UniversityHeader
                    university={leftUniversity}
                    accent="blue"
                  />

                  <div className="mt-6 flex flex-col items-center rounded-3xl bg-slate-50 p-6 dark:bg-slate-800/60">

                    <ScoreRing
                      score={leftScore}
                      accent="blue"
                    />

                    <p className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                      {scoreLabel(leftScore)}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Personalized AI fit score
                    </p>

                  </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                  <UniversityHeader
                    university={rightUniversity}
                    accent="purple"
                  />

                  <div className="mt-6 flex flex-col items-center rounded-3xl bg-slate-50 p-6 dark:bg-slate-800/60">

                    <ScoreRing
                      score={rightScore}
                      accent="purple"
                    />

                    <p className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white">
                      {scoreLabel(rightScore)}
                    </p>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Personalized AI fit score
                    </p>

                  </div>
                </div>

              </section>

              {/* WINNER */}

              <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-500 via-green-600 to-teal-700 p-8 text-white shadow-2xl">

                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

                <div className="relative">

                  <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur">
                    🏆 AI Decision
                  </div>

                  <h2 className="mt-6 text-4xl font-extrabold">
                    {winner}
                  </h2>

                  <p className="mt-3 max-w-3xl text-lg leading-8 text-emerald-50">
                    {winner === "It's a tie"
                      ? "Both universities appear to be similarly aligned with the factors considered in this comparison."
                      : `${winner} currently has the stronger personalized fit score based on the profile and criteria analyzed by EduBridgeAI.`}
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                      <p className="text-xs text-emerald-100">
                        {left}
                      </p>

                      <p className="mt-1 text-3xl font-extrabold">
                        {leftScore}/100
                      </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                      <p className="text-xs text-emerald-100">
                        {right}
                      </p>

                      <p className="mt-1 text-3xl font-extrabold">
                        {rightScore}/100
                      </p>
                    </div>

                  </div>
                </div>
              </section>

              {/* COMPARISON TABLE */}

              <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

                <div className="border-b border-slate-200 p-6 dark:border-slate-800 lg:p-8">

                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    📊 Side-by-side analysis
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Compare the factors that matter beyond
                    university rankings.
                  </p>

                </div>

                <div className="hidden grid-cols-[1.1fr_1fr_1fr] border-b border-slate-200 bg-slate-50 text-sm font-bold dark:border-slate-800 dark:bg-slate-800/50 md:grid">

                  <div className="p-5">
                    Metric
                  </div>

                  <div className="border-l border-slate-200 p-5 text-blue-600 dark:border-slate-700 dark:text-blue-400">
                    {left}
                  </div>

                  <div className="border-l border-slate-200 p-5 text-purple-600 dark:border-slate-700 dark:text-purple-400">
                    {right}
                  </div>

                </div>

                {COMPARISON_FIELDS.map(
                  (field) => (
                    <ComparisonRow
                      key={field.key}
                      field={field}
                      left={left}
                      right={right}
                      comparison={comparison}
                    />
                  )
                )}

              </section>

              {/* PROS / CONS */}

              <section className="grid gap-8 lg:grid-cols-2">

                <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                  <div className="mb-8">

                    <div className="inline-flex rounded-xl bg-emerald-50 px-3 py-2 text-xl dark:bg-emerald-950/30">
                      ✅
                    </div>

                    <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
                      Advantages
                    </h2>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Where each university may have an edge.
                    </p>

                  </div>

                  <div className="space-y-8">

                    <InsightList
                      title={left}
                      items={comparison.pros?.[left]}
                      icon="🔵"
                      emptyText="No specific advantages were returned."
                    />

                    <InsightList
                      title={right}
                      items={comparison.pros?.[right]}
                      icon="🟣"
                      emptyText="No specific advantages were returned."
                    />

                  </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                  <div className="mb-8">

                    <div className="inline-flex rounded-xl bg-red-50 px-3 py-2 text-xl dark:bg-red-950/30">
                      ⚠️
                    </div>

                    <h2 className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
                      Trade-offs
                    </h2>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Important limitations to consider before
                      deciding.
                    </p>

                  </div>

                  <div className="space-y-8">

                    <InsightList
                      title={left}
                      items={comparison.cons?.[left]}
                      icon="🔵"
                      emptyText="No specific trade-offs were returned."
                    />

                    <InsightList
                      title={right}
                      items={comparison.cons?.[right]}
                      icon="🟣"
                      emptyText="No specific trade-offs were returned."
                    />

                  </div>
                </div>

              </section>

              {/* BEST FOR */}

              <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:p-8">

                <div>

                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    🎯 Who is each university best for?
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    The strongest university isn't universal.
                    Fit depends on what you want from your
                    undergraduate experience.
                  </p>

                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-2">

                  <div className="rounded-3xl border border-blue-100 bg-blue-50 p-6 dark:border-blue-900/40 dark:bg-blue-950/20">

                    <h3 className="text-xl font-extrabold text-blue-700 dark:text-blue-400">
                      {left}
                    </h3>

                    <p className="mt-4 leading-7 text-slate-700 dark:text-slate-300">
                      {comparison.bestFor?.[left] ||
                        "No personalized recommendation available."}
                    </p>

                  </div>

                  <div className="rounded-3xl border border-purple-100 bg-purple-50 p-6 dark:border-purple-900/40 dark:bg-purple-950/20">

                    <h3 className="text-xl font-extrabold text-purple-700 dark:text-purple-400">
                      {right}
                    </h3>

                    <p className="mt-4 leading-7 text-slate-700 dark:text-slate-300">
                      {comparison.bestFor?.[right] ||
                        "No personalized recommendation available."}
                    </p>

                  </div>

                </div>
              </section>

              {/* PERSONALIZED RECOMMENDATION */}

              <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 text-white shadow-2xl">

                <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

                <div className="relative">

                  <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur">
                    🤖 Personalized AI recommendation
                  </div>

                  <h2 className="mt-6 text-3xl font-extrabold">
                    What EduBridgeAI recommends
                  </h2>

                  <div className="mt-6 max-w-4xl whitespace-pre-wrap text-base leading-8 text-blue-100">
                    {comparison.recommendation ||
                      "No personalized recommendation was returned."}
                  </div>

                </div>
              </section>

              {/* DECISION SUMMARY */}

              <section className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  📈 Decision summary
                </h2>

                <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                  <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Higher fit
                    </p>

                    <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                      {winner}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Score gap
                    </p>

                    <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                      {Math.abs(
                        leftScore - rightScore
                      )}{" "}
                      points
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Profile analysis
                    </p>

                    <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                      {profile
                        ? "Personalized"
                        : "General"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-800/60">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Decision confidence
                    </p>

                    <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                      {Math.abs(
                        leftScore - rightScore
                      ) >= 15
                        ? "Clear"
                        : Math.abs(
                            leftScore - rightScore
                          ) >= 7
                        ? "Moderate"
                        : "Close"}
                    </p>
                  </div>

                </div>
              </section>

              {/* NEXT STEPS */}

              <section className="grid gap-8 lg:grid-cols-2">

                <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">

                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    🚀 Recommended next steps
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Turn this comparison into an admissions
                    decision.
                  </p>

                  <div className="mt-7 space-y-5">

                    <NextStep number="1">
                      Verify tuition, financial aid and
                      scholarship information on each
                      university's official website.
                    </NextStep>

                    <NextStep number="2">
                      Compare the undergraduate Computer
                      Science curriculum and research
                      opportunities.
                    </NextStep>

                    <NextStep number="3">
                      Review internship, recruiting and
                      career opportunities for your intended
                      field.
                    </NextStep>

                    <NextStep number="4">
                      Add both universities to your
                      application strategy rather than
                      treating the AI recommendation as a
                      guaranteed admission prediction.
                    </NextStep>

                    <NextStep number="5">
                      Revisit this comparison as your grades,
                      test scores and goals change.
                    </NextStep>

                  </div>
                </div>

                <div className="rounded-[2rem] border border-blue-100 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-7 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">

                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-lg">
                    ✨
                  </div>

                  <h2 className="mt-6 text-2xl font-extrabold text-slate-900 dark:text-white">
                    Think beyond rankings
                  </h2>

                  <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
                    A university with a higher global ranking
                    isn't automatically the better choice for
                    you. Academic interests, affordability,
                    research access, campus environment and
                    career goals can dramatically change the
                    decision.
                  </p>

                  <div className="mt-6 rounded-2xl border border-blue-100 bg-white/70 p-5 dark:border-slate-700 dark:bg-slate-800/60">

                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      EduBridgeAI principle
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      Optimize for your personal fit—not
                      someone else's definition of prestige.
                    </p>

                  </div>
                </div>

              </section>

              {/* =====================================================
                  DISCLAIMER
                  ===================================================== */}

              <section className="rounded-[2rem] border border-amber-300 bg-amber-50 p-7">

                <div className="flex gap-4">

                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-xl font-bold text-white">
                    !
                  </div>

                  <div>

                    {/* IMPORTANT:
                        No dark:text-* classes here.
                        This keeps the exported PDF readable.
                    */}

                    <h2 className="text-lg font-extrabold text-amber-900">
                      Important information
                    </h2>

                    <p className="mt-2 text-sm leading-7 text-slate-800">
                      AI-generated comparisons are
                      decision-support tools, not admissions
                      guarantees. University statistics,
                      tuition, admission policies, financial
                      aid and program offerings can change.
                      Verify important information through
                      official university sources before making
                      application or enrollment decisions.
                    </p>

                  </div>
                </div>
              </section>

            </div>
          )}

          {/* =====================================================
              FOOTER
          ===================================================== */}

          <section className="mt-10 rounded-[2rem] bg-slate-900 p-8 text-center text-white shadow-xl">

            <h2 className="text-2xl font-extrabold">
              EduBridgeAI University Intelligence
            </h2>

            <p className="mx-auto mt-3 max-w-3xl text-sm leading-7 text-slate-400">
              Make better university decisions using
              personalized AI analysis across academics,
              affordability, research, career outcomes and
              student fit.
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">

              {[
                "🏛️ University Fit",
                "🎓 Admissions",
                "💰 Financial Planning",
                "💻 Computer Science",
                "🚀 Career Strategy",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300"
                >
                  {item}
                </span>
              ))}

            </div>
          </section>

        </div>
      </main>
    </>
  );
}