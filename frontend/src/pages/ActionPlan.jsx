import { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import toast from "react-hot-toast";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { getProfile } from "../services/profileService";
import { saveActionPlan } from "../services/actionPlanService";

import API_BASE_URL from "../config";

import { Button } from "@/components/ui/Button";

// SIDEBAR
import Sidebar from "../components/sidebar/Sidebar";

// ============================================================
// ACTION PLAN PROFILE LOADER
// ============================================================

function ActionPlanProfileLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = [
    "Loading your academic profile...",
    "Preparing your admission strategy...",
    "Reviewing your goals and target university...",
    "Getting everything ready for your roadmap...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(
        (prev) => (prev + 1) % messages.length
      );
    }, 2200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 px-6">
      <div className="w-full max-w-xl">
        <div className="relative overflow-hidden rounded-[2rem] border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-10 shadow-2xl">

          {/* BACKGROUND GLOW */}

          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

          {/* CONTENT */}

          <div className="relative flex flex-col items-center text-center">

            {/* ANIMATED PROFILE / STRATEGY ICON */}

            <div className="relative flex h-32 w-32 items-center justify-center">

              {/* OUTER RING */}

              <div
                className="
                  absolute
                  inset-0
                  rounded-full
                  border-4
                  border-transparent
                  border-t-blue-600
                  border-r-indigo-500
                  animate-spin
                "
                style={{
                  animationDuration: "1.7s",
                }}
              />

              {/* INNER RING */}

              <div
                className="
                  absolute
                  inset-3
                  rounded-full
                  border-4
                  border-transparent
                  border-b-indigo-600
                  border-l-blue-400
                  animate-spin
                "
                style={{
                  animationDirection: "reverse",
                  animationDuration: "2.3s",
                }}
              />

              {/* CENTER */}

              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-blue-600/30">

                <span className="text-4xl animate-pulse">
                  🎯
                </span>

              </div>

              {/* ORBIT DOTS */}

              <span
                className="
                  absolute
                  -top-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-blue-500
                  shadow-lg
                  shadow-blue-500/50
                  animate-pulse
                "
              />

              <span
                className="
                  absolute
                  top-1/2
                  -right-1
                  h-3
                  w-3
                  -translate-y-1/2
                  rounded-full
                  bg-indigo-500
                  shadow-lg
                  shadow-indigo-500/50
                  animate-pulse
                "
                style={{
                  animationDelay: "0.4s",
                }}
              />

              <span
                className="
                  absolute
                  -bottom-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-purple-500
                  shadow-lg
                  shadow-purple-500/50
                  animate-pulse
                "
                style={{
                  animationDelay: "0.8s",
                }}
              />

            </div>

            {/* LABEL */}

            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2">

              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />

              <span className="text-xs font-black uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
                AI Admission Strategy
              </span>

            </div>

            {/* TITLE */}

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Preparing Your
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Admission Strategy
              </span>
            </h2>

            {/* DESCRIPTION */}

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500 dark:text-slate-400">
              EduBridgeAI is loading your profile so it can
              prepare a personalized admission roadmap for
              your goals.
            </p>

            {/* CURRENT STATUS */}

            <div className="mt-7 min-h-[28px]">

              <p
                key={messageIndex}
                className="text-sm font-bold text-slate-700 dark:text-slate-300 animate-pulse"
              >
                {messages[messageIndex]}
              </p>

            </div>

            {/* PROGRESS DOTS */}

            <div className="mt-6 flex items-center gap-2">

              {[0, 1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"
                  style={{
                    animationDelay: `${dot * 0.2}s`,
                  }}
                />
              ))}

            </div>

            {/* FOOTER */}

            <div className="mt-7 rounded-2xl bg-slate-50 dark:bg-slate-800 px-5 py-3">

              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                🎯 Your profile is being prepared for your
                personalized admission roadmap.
              </p>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

// ============================================================
// AI ADMISSION ACTION PLAN LOADER
// ============================================================

function ActionPlanLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  const messages = [
    "Analyzing your academic profile...",
    "Evaluating your extracurricular activities...",
    "Studying your target university...",
    "Identifying your strongest opportunities...",
    "Building your personalized roadmap...",
    "Creating your admission strategy...",
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex min-h-[520px] items-center justify-center px-4">
      <div className="w-full max-w-2xl">

        <div className="relative overflow-hidden rounded-[2rem] border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-10 shadow-2xl">

          {/* BACKGROUND GLOW */}

          <div className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />

          {/* MAIN CONTENT */}

          <div className="relative flex flex-col items-center text-center">

            {/* ANIMATED ORBIT */}

            <div className="relative flex h-36 w-36 items-center justify-center">

              {/* Outer rotating ring */}

              <div
                className="
                  absolute
                  inset-0
                  rounded-full
                  border-4
                  border-transparent
                  border-t-blue-600
                  border-r-indigo-500
                  animate-spin
                "
                style={{
                  animationDuration: "1.6s",
                }}
              />

              {/* Middle rotating ring */}

              <div
                className="
                  absolute
                  inset-3
                  rounded-full
                  border-4
                  border-transparent
                  border-b-purple-600
                  border-l-blue-400
                  animate-spin
                "
                style={{
                  animationDirection: "reverse",
                  animationDuration: "2.2s",
                }}
              />

              {/* Inner circle */}

              <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-blue-600/30">

                <span className="text-4xl animate-pulse">
                  🎯
                </span>

              </div>

              {/* Orbit dots */}

              <span
                className="
                  absolute
                  -top-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-blue-500
                  shadow-lg
                  shadow-blue-500/50
                  animate-pulse
                "
              />

              <span
                className="
                  absolute
                  top-1/2
                  -right-1
                  h-3
                  w-3
                  -translate-y-1/2
                  rounded-full
                  bg-indigo-500
                  shadow-lg
                  shadow-indigo-500/50
                  animate-pulse
                "
                style={{
                  animationDelay: "0.4s",
                }}
              />

              <span
                className="
                  absolute
                  -bottom-1
                  left-1/2
                  h-3
                  w-3
                  -translate-x-1/2
                  rounded-full
                  bg-purple-500
                  shadow-lg
                  shadow-purple-500/50
                  animate-pulse
                "
                style={{
                  animationDelay: "0.8s",
                }}
              />

            </div>

            {/* LABEL */}

            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2">

              <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />

              <span className="text-xs font-black uppercase tracking-[0.18em] text-blue-700 dark:text-blue-400">
                AI Admission Strategy
              </span>

            </div>

            {/* TITLE */}

            <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Building Your
              <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Admission Roadmap
              </span>
            </h2>

            {/* DESCRIPTION */}

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
              EduBridgeAI is analyzing your profile and creating
              a personalized strategy for your journey to
              your dream university.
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

            {/* PROGRESS DOTS */}

            <div className="mt-7 flex items-center gap-2">

              {[0, 1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  className="h-2 w-2 rounded-full bg-blue-500 animate-pulse"
                  style={{
                    animationDelay: `${dot * 0.2}s`,
                  }}
                />
              ))}

            </div>

            {/* FOOTER */}

            <div className="mt-8 rounded-2xl bg-slate-50 dark:bg-slate-800 px-5 py-3">

              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ✨ This may take a little while while the AI
                builds your personalized strategy.
              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}

// ============================================================
// SMALL UI COMPONENTS
// ============================================================

function SectionCard({
  icon,
  title,
  subtitle,
  children,
  className = "",
}) {
  return (
    <div
      className={`rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all duration-300 hover:shadow-lg ${className}`}
    >
      <div className="border-b border-slate-200 dark:border-slate-800 px-7 py-6">
        <div className="flex items-start gap-4">
          {icon && (
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-2xl">
              {icon}
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="p-7">{children}</div>
    </div>
  );
}

function ProfileField({
  label,
  name,
  value,
  placeholder,
  onChange,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>

      <input
        id={name}
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="
          w-full
          rounded-xl
          border
          border-slate-200
          dark:border-slate-700
          bg-slate-50
          dark:bg-slate-800
          px-4
          py-3.5
          text-slate-900
          dark:text-white
          placeholder:text-slate-400
          outline-none
          transition
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-500/10
        "
      />
    </div>
  );
}

function ListCard({
  icon,
  title,
  subtitle,
  items,
  variant = "green",
}) {
  const styles = {
    green: {
      wrapper:
        "border-green-200 dark:border-green-900 bg-green-50/70 dark:bg-green-950/20",
      icon: "bg-green-100 dark:bg-green-900/40",
      title: "text-green-700 dark:text-green-400",
      bullet:
        "bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400",
    },

    red: {
      wrapper:
        "border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/20",
      icon: "bg-red-100 dark:bg-red-900/40",
      title: "text-red-700 dark:text-red-400",
      bullet:
        "bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400",
    },
  };

  const style = styles[variant] || styles.green;

  return (
    <div
      className={`rounded-3xl border p-7 ${style.wrapper}`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl text-2xl ${style.icon}`}
        >
          {icon}
        </div>

        <div>
          <h3
            className={`text-2xl font-black ${style.title}`}
          >
            {title}
          </h3>

          {subtitle && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {Array.isArray(items) && items.length > 0 ? (
          items.map((item, index) => (
            <div
              key={index}
              className="
                flex
                items-start
                gap-3
                rounded-2xl
                bg-white/80
                dark:bg-slate-900/60
                p-4
                border
                border-white/70
                dark:border-slate-800
              "
            >
              <span
                className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full font-bold ${style.bullet}`}
              >
                {variant === "red" ? "!" : "✓"}
              </span>

              <p className="leading-7 text-slate-700 dark:text-slate-300">
                {item}
              </p>
            </div>
          ))
        ) : (
          <p className="text-slate-500 dark:text-slate-400">
            No information available.
          </p>
        )}
      </div>
    </div>
  );
}

function RoadmapStep({
  step,
  index,
}) {
  return (
    <div className="relative flex gap-5">
      <div className="flex flex-col items-center">
        <div className="relative z-10 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-black shadow-lg shadow-blue-600/20">
          {index + 1}
        </div>

        <div className="mt-2 h-full w-px bg-blue-200 dark:bg-blue-900" />
      </div>

      <div className="mb-7 flex-1 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blue-100 dark:bg-blue-900/40 px-3 py-1 text-xs font-black uppercase tracking-wide text-blue-700 dark:text-blue-400">
            Step {index + 1}
          </span>

          {step?.title && (
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {step.title}
            </h3>
          )}
        </div>

        {step?.description && (
          <p className="mt-4 leading-8 text-slate-600 dark:text-slate-300">
            {step.description}
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ActionPlan() {
  const [formData, setFormData] = useState({
    currentClass: "",
    major: "",
    dreamUniversity: "",
    percentage: "",
    sat: "",
    extracurriculars: "",
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);

  const [plan, setPlan] = useState(null);

  // ============================================================
  // LOAD PROFILE
  // ============================================================

  useEffect(() => {
    loadStudentProfile();
  }, []);

  async function loadStudentProfile() {
    try {
      if (!auth.currentUser) {
        setProfileLoading(false);
        return;
      }

      const profile = await getProfile(
        auth.currentUser.uid
      );

      if (profile) {
        setFormData({
          currentClass:
            profile.currentClass || "",

          major:
            profile.major || "",

          dreamUniversity:
            profile.dreamUniversity || "",

          percentage:
            profile.percentage || "",

          sat:
            profile.sat || "",

          extracurriculars:
            profile.extracurriculars || "",
        });
      }
    } catch (error) {
      console.error(
        "Profile loading error:",
        error
      );

      toast.error(
        "Failed to load your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  }

  // ============================================================
  // HANDLE INPUT
  // ============================================================

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // ============================================================
  // GENERATE PLAN
  // ============================================================

  async function generatePlan(e) {
    e.preventDefault();

    if (!formData.currentClass.trim()) {
      toast.error("Please enter your current class.");
      return;
    }

    if (!formData.major.trim()) {
      toast.error("Please enter your intended major.");
      return;
    }

    if (!formData.dreamUniversity.trim()) {
      toast.error("Please enter your dream university.");
      return;
    }

    try {
      setLoading(true);
      setPlan(null);

      const response = await axios.post(
        `${API_BASE_URL}/action-plan`,
        formData
      );

      setPlan(response.data);

      // --------------------------------------------------------
      // NOTIFICATION
      // --------------------------------------------------------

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
              title: "Admission Action Plan Ready",
              description:
                `Your personalized admission roadmap for ${
                  formData.dreamUniversity
                } is ready to review.`,
              category: "Action Plan",
              icon: "🎯",
              color: "bg-blue-500",
              priority: "success",
              link: "/action-plan",
              read: false,
              new: true,
              createdAt: serverTimestamp(),
            }
          );
        } catch (notificationError) {
          console.error(
            "Action plan notification error:",
            notificationError
          );
        }
      }

      toast.success(
        "Your personalized admission plan is ready!"
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (error) {
      console.error(
        "Action plan error:",
        error
      );

      toast.error(
        error.response?.data?.error ||
          "Failed to generate your action plan."
      );
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // SAVE PLAN
  // ============================================================

  async function handleSavePlan() {
    if (!plan) {
      toast.error(
        "Generate an action plan first."
      );
      return;
    }

    if (!auth.currentUser) {
      toast.error(
        "Please log in to save your action plan."
      );
      return;
    }

    try {
      setSaving(true);

      await saveActionPlan(
        auth.currentUser.uid,
        plan
      );

      toast.success(
        "Action plan saved successfully!"
      );
    } catch (error) {
      console.error(
        "Save action plan error:",
        error
      );

      toast.error(
        "Failed to save your action plan."
      );
    } finally {
      setSaving(false);
    }
  }

  // ============================================================
  // EXPORT COMPLETE ACTION PLAN PDF
  // ============================================================

  async function downloadPDF() {
    if (!plan) {
      toast.error("Nothing to export.");
      return;
    }

    if (exportingPDF) {
      return;
    }

    try {
      setExportingPDF(true);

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

      const normalizeValue = (value) => {
        if (value === undefined || value === null) {
          return "";
        }

        if (Array.isArray(value)) {
          return value.join(", ");
        }

        if (typeof value === "object") {
          return Object.entries(value)
            .map(([key, item]) => `${key}: ${item}`)
            .join(" | ");
        }

        return String(value);
      };

      const ensureSpace = (height = 8) => {
        if (cursorY + height > pageHeight - bottomMargin) {
          pdf.addPage();
          cursorY = 18;
        }
      };

      const drawPageNumbers = () => {
        const totalPages = pdf.getNumberOfPages();

        for (let page = 1; page <= totalPages; page += 1) {
          pdf.setPage(page);

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.setTextColor(120, 120, 120);

          pdf.text(
            `EduBridgeAI • Admission Action Plan • Page ${page} of ${totalPages}`,
            pageWidth / 2,
            pageHeight - 8,
            { align: "center" }
          );
        }
      };

      const addTitle = (title) => {
        ensureSpace(18);

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(21);
        pdf.setTextColor(30, 64, 175);

        pdf.text(title, margin, cursorY);
        cursorY += 9;

        pdf.setDrawColor(203, 213, 225);
        pdf.line(
          margin,
          cursorY,
          pageWidth - margin,
          cursorY
        );

        cursorY += 8;
      };

      const addHeading = (heading) => {
        ensureSpace(16);

        cursorY += 2;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(14);
        pdf.setTextColor(30, 41, 59);

        pdf.text(heading, margin, cursorY);

        cursorY += 7;
      };

      const addParagraph = (
        value,
        {
          fontSize = 10,
          color = [71, 85, 105],
          lineHeight = 5,
          spacingAfter = 4,
          bold = false,
        } = {}
      ) => {
        const content = normalizeValue(value).trim();

        if (!content) {
          return;
        }

        pdf.setFont(
          "helvetica",
          bold ? "bold" : "normal"
        );
        pdf.setFontSize(fontSize);
        pdf.setTextColor(
          color[0],
          color[1],
          color[2]
        );

        const lines = pdf.splitTextToSize(
          content,
          contentWidth
        );

        lines.forEach((line) => {
          ensureSpace(lineHeight);

          pdf.text(
            line,
            margin,
            cursorY
          );

          cursorY += lineHeight;
        });

        cursorY += spacingAfter;
      };

      const addBullets = (
        items,
        {
          bullet = "•",
          color = [71, 85, 105],
        } = {}
      ) => {
        const list = Array.isArray(items)
          ? items
          : items
          ? [items]
          : [];

        if (list.length === 0) {
          addParagraph("No information available.", {
            fontSize: 10,
            color: [100, 116, 139],
          });
          return;
        }

        list.forEach((item) => {
          const content = normalizeValue(item).trim();

          if (!content) {
            return;
          }

          const bulletWidth = 6;
          const lineHeight = 5;
          const lines = pdf.splitTextToSize(
            content,
            contentWidth - bulletWidth
          );

          lines.forEach((line, lineIndex) => {
            ensureSpace(lineHeight);

            pdf.setFont(
              "helvetica",
              lineIndex === 0 ? "bold" : "normal"
            );
            pdf.setFontSize(10);
            pdf.setTextColor(
              color[0],
              color[1],
              color[2]
            );

            if (lineIndex === 0) {
              pdf.text(
                bullet,
                margin,
                cursorY
              );
            }

            pdf.text(
              line,
              margin + bulletWidth,
              cursorY
            );

            cursorY += lineHeight;
          });

          cursorY += 2;
        });

        cursorY += 2;
      };

      const addProfileGrid = () => {
        const data = [
          [
            "Current Class",
            formData.currentClass || "—",
          ],
          [
            "Academic Score",
            formData.percentage || "—",
          ],
          [
            "SAT Score",
            formData.sat || "—",
          ],
          [
            "Intended Major",
            formData.major || "—",
          ],
        ];

        const gap = 4;
        const columns = 2;
        const boxWidth =
          (contentWidth - gap) / columns;
        const boxHeight = 24;

        ensureSpace(boxHeight * 2 + gap + 6);

        data.forEach(([label, value], index) => {
          const row = Math.floor(index / columns);
          const column = index % columns;

          const x =
            margin +
            column * (boxWidth + gap);

          const y =
            cursorY +
            row * (boxHeight + gap);

          pdf.setFillColor(
            239,
            246,
            255
          );

          pdf.setDrawColor(
            191,
            219,
            254
          );

          pdf.roundedRect(
            x,
            y,
            boxWidth,
            boxHeight,
            2.5,
            2.5,
            "FD"
          );

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(8);
          pdf.setTextColor(
            30,
            64,
            175
          );

          pdf.text(
            label.toUpperCase(),
            x + 4,
            y + 7
          );

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(10);
          pdf.setTextColor(
            30,
            41,
            59
          );

          const valueLines = pdf.splitTextToSize(
            normalizeValue(value),
            boxWidth - 8
          );

          pdf.text(
            valueLines.slice(0, 2),
            x + 4,
            y + 15
          );
        });

        cursorY +=
          boxHeight * 2 +
          gap +
          8;
      };

      const addRoadmap = (roadmap) => {
        if (!Array.isArray(roadmap) || roadmap.length === 0) {
          addParagraph("No roadmap was returned.", {
            fontSize: 10,
            color: [100, 116, 139],
          });
          return;
        }

        roadmap.forEach((step, index) => {
          const title =
            step?.title ||
            `Step ${index + 1}`;

          const description =
            step?.description ||
            "No description provided.";

          const titleLines =
            pdf.splitTextToSize(
              `${index + 1}. ${normalizeValue(title)}`,
              contentWidth - 10
            );

          const descriptionLines =
            pdf.splitTextToSize(
              normalizeValue(description),
              contentWidth - 10
            );

          const estimatedHeight =
            10 +
            titleLines.length * 5 +
            4 +
            Math.max(
              descriptionLines.length * 5,
              5
            ) +
            8;

          if (
            estimatedHeight >
            pageHeight - bottomMargin - 18
          ) {
            addHeading(`Step ${index + 1}`);
            addParagraph(title, {
              fontSize: 11,
              color: [30, 64, 175],
              bold: true,
              spacingAfter: 3,
            });
            addParagraph(description);
            return;
          }

          ensureSpace(estimatedHeight);

          const boxTop = cursorY;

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
            boxTop,
            contentWidth,
            estimatedHeight,
            3,
            3,
            "FD"
          );

          cursorY += 7;

          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(11);
          pdf.setTextColor(
            30,
            64,
            175
          );

          titleLines.forEach((line) => {
            pdf.text(
              line,
              margin + 5,
              cursorY
            );
            cursorY += 5;
          });

          cursorY += 2;

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(10);
          pdf.setTextColor(
            71,
            85,
            105
          );

          descriptionLines.forEach((line) => {
            pdf.text(
              line,
              margin + 5,
              cursorY
            );
            cursorY += 5;
          });

          cursorY =
            boxTop +
            estimatedHeight +
            5;
        });
      };

      addTitle(
        "EduBridgeAI Admission Action Plan"
      );

      addParagraph(
        `Generated on ${new Date().toLocaleString()}`,
        {
          fontSize: 9,
          color: [100, 116, 139],
          spacingAfter: 2,
        }
      );

      addParagraph(
        "A personalized admissions roadmap generated from the information provided to EduBridgeAI.",
        {
          fontSize: 10,
          color: [71, 85, 105],
          spacingAfter: 6,
        }
      );

      addHeading(
        "Student & Target Profile"
      );

      addProfileGrid();

      addParagraph(
        `Dream University: ${
          formData.dreamUniversity || "Not set"
        }`,
        {
          fontSize: 11,
          color: [30, 41, 59],
          bold: true,
          spacingAfter: 3,
        }
      );

      addParagraph(
        `Intended Major: ${
          formData.major || "Not set"
        }`,
        {
          fontSize: 10,
          color: [71, 85, 105],
          spacingAfter: 5,
        }
      );

      addHeading(
        "Your Strengths"
      );

      addBullets(
        plan.strengths,
        {
          bullet: "✓",
          color: [22, 101, 52],
        }
      );

      addHeading(
        "Priority Improvements"
      );

      addBullets(
        plan.improvements,
        {
          bullet: "!",
          color: [153, 27, 27],
        }
      );

      addHeading(
        "Personalized Roadmap"
      );

      addRoadmap(
        plan.roadmap
      );

      addHeading(
        "Final Advice"
      );

      addParagraph(
        plan.finalAdvice ||
          "Continue building meaningful achievements and strengthening your application strategically.",
        {
          fontSize: 10.5,
          color: [71, 85, 105],
          lineHeight: 5.5,
          spacingAfter: 6,
        }
      );

      addHeading(
        "Important Note"
      );

      addParagraph(
        "This roadmap is an AI-generated strategic recommendation based on the information you provided. It is designed to help prioritize preparation and does not guarantee admission to any university.",
        {
          fontSize: 9,
          color: [100, 116, 139],
          lineHeight: 4.8,
          spacingAfter: 3,
        }
      );

      drawPageNumbers();

      pdf.save(
        "EduBridgeAI-Admission-Action-Plan-Complete.pdf"
      );

      toast.success(
        "Complete action plan PDF exported successfully!"
      );
    } catch (error) {
      console.error(
        "Action plan PDF export error:",
        error
      );

      toast.error(
        error?.message ||
          "Unable to export the complete action plan PDF."
      );
    } finally {
      setExportingPDF(false);
    }
  }

  // ============================================================
  // RESET
  // ============================================================

  function resetPlan() {
    setPlan(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    toast.success(
      "Ready to build a new admission plan."
    );
  }

  // ============================================================
  // PROFILE LOADING
  // ============================================================

  if (profileLoading) {
    return (
      <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

        <Sidebar />

        <div className="flex-1 ml-72 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <ActionPlanProfileLoader />
        </div>

      </div>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

      <Sidebar />

      <div className="flex-1 ml-72 min-w-0">

        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors duration-300">

          {/* ======================================================
              HERO
          ====================================================== */}

          <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800">

            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-purple-600/10" />

            <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="absolute -right-32 -top-20 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-6 py-16 lg:px-8">

              <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

                <div className="max-w-4xl">

                  <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2 text-sm font-bold text-blue-600 dark:text-blue-400">

                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />

                    AI ADMISSION STRATEGY

                  </div>

                  <h1 className="mt-6 text-5xl font-black tracking-tight sm:text-6xl">

                    Build your path to

                    <span className="block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">

                      your dream university.

                    </span>

                  </h1>

                  <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600 dark:text-slate-400">

                    Generate a personalized admissions roadmap
                    based on your academics, goals, test scores,
                    extracurricular profile and target university.

                  </p>

                </div>

                {plan && (
                  <div className="flex flex-wrap gap-3">

                    <button
                      onClick={handleSavePlan}
                      disabled={saving}
                      className="
                        rounded-xl
                        bg-green-600
                        px-5
                        py-3
                        text-sm
                        font-bold
                        text-white
                        shadow-lg
                        transition
                        hover:bg-green-700
                        disabled:cursor-not-allowed
                        disabled:bg-slate-400
                      "
                    >
                      {saving
                        ? "Saving..."
                        : "💾 Save Plan"}
                    </button>

                    <button
                      onClick={resetPlan}
                      className="
                        rounded-xl
                        border
                        border-slate-200
                        dark:border-slate-700
                        bg-white
                        dark:bg-slate-900
                        px-5
                        py-3
                        text-sm
                        font-bold
                        transition
                        hover:bg-slate-100
                        dark:hover:bg-slate-800
                      "
                    >
                      🔄 New Plan
                    </button>

                  </div>
                )}

              </div>

            </div>

          </section>

          {/* ======================================================
              MAIN
          ====================================================== */}

          <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8">

            {!plan && !loading && (
              <div className="grid gap-8 lg:grid-cols-[1fr_360px]">

                <SectionCard
                  icon="🎯"
                  title="Build Your Admission Strategy"
                  subtitle="Tell EduBridgeAI about your current profile and goals."
                >

                  <form
                    onSubmit={generatePlan}
                    className="space-y-7"
                  >

                    <div className="grid gap-6 md:grid-cols-2">

                      <ProfileField
                        label="Current Class"
                        name="currentClass"
                        value={formData.currentClass}
                        onChange={handleChange}
                        placeholder="Class 11"
                      />

                      <ProfileField
                        label="Intended Major"
                        name="major"
                        value={formData.major}
                        onChange={handleChange}
                        placeholder="Computer Science"
                      />

                      <ProfileField
                        label="Dream University"
                        name="dreamUniversity"
                        value={formData.dreamUniversity}
                        onChange={handleChange}
                        placeholder="MIT"
                      />

                      <ProfileField
                        label="Percentage / GPA"
                        name="percentage"
                        value={formData.percentage}
                        onChange={handleChange}
                        placeholder="95"
                      />

                      <ProfileField
                        label="SAT Score"
                        name="sat"
                        value={formData.sat}
                        onChange={handleChange}
                        placeholder="1500"
                      />

                    </div>

                    <div>
                      <label
                        htmlFor="extracurriculars"
                        className="mb-2 block text-sm font-bold text-slate-700 dark:text-slate-300"
                      >
                        Extracurricular Activities
                      </label>

                      <textarea
                        id="extracurriculars"
                        name="extracurriculars"
                        value={
                          formData.extracurriculars
                        }
                        onChange={handleChange}
                        rows={6}
                        placeholder="AI projects, research, debate, volunteering, leadership, competitions, clubs..."
                        className="
                          w-full
                          resize-y
                          rounded-2xl
                          border
                          border-slate-200
                          dark:border-slate-700
                          bg-slate-50
                          dark:bg-slate-800
                          px-5
                          py-4
                          text-slate-900
                          dark:text-white
                          placeholder:text-slate-400
                          leading-7
                          outline-none
                          transition
                          focus:border-blue-500
                          focus:ring-4
                          focus:ring-blue-500/10
                        "
                      />

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Include meaningful projects,
                        leadership, competitions, research,
                        volunteering and other activities.
                      </p>
                    </div>

                    <Button
                      type="submit"
                      loading={loading}
                      className="h-14 w-full rounded-2xl text-base font-bold shadow-lg"
                    >
                      🚀 Generate My Admission Plan
                    </Button>

                  </form>

                </SectionCard>

                <div className="space-y-6">

                  <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm">

                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950/50 text-2xl">
                      🧠
                    </div>

                    <h3 className="mt-5 text-xl font-black">
                      What EduBridgeAI analyzes
                    </h3>

                    <div className="mt-5 space-y-3">

                      {[
                        ["🎓", "Academic profile"],
                        ["📊", "Standardized testing"],
                        ["💻", "Intended major"],
                        ["🏆", "Extracurricular profile"],
                        ["🎯", "Target university"],
                        ["🚀", "Improvement opportunities"],
                      ].map(([icon, text]) => (
                        <div
                          key={text}
                          className="flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800 p-3"
                        >
                          <span className="text-lg">
                            {icon}
                          </span>

                          <span className="text-sm font-semibold">
                            {text}
                          </span>
                        </div>
                      ))}

                    </div>

                  </div>

                  <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-7 text-white shadow-xl">

                    <div className="text-3xl">
                      💡
                    </div>

                    <h3 className="mt-4 text-xl font-black">
                      Strategy over checklists
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-blue-50">
                      Strong applications are not built by
                      collecting random activities. Focus on
                      meaningful work, sustained involvement,
                      intellectual curiosity and measurable
                      impact.
                    </p>

                  </div>

                </div>

              </div>
            )}

            {/* ====================================================
                AI ADMISSION ACTION PLAN LOADING
            ==================================================== */}

            {loading && (
              <ActionPlanLoader />
            )}

            {/* ====================================================
                RESULTS
            ==================================================== */}

            {plan && !loading && (
              <div className="space-y-8">

                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

                  <div>

                    <div className="inline-flex items-center gap-2 rounded-full bg-green-50 dark:bg-green-950/30 px-4 py-2 text-sm font-bold text-green-600 dark:text-green-400">

                      <span className="h-2 w-2 rounded-full bg-green-500" />

                      STRATEGY GENERATED

                    </div>

                    <h2 className="mt-4 text-4xl font-black tracking-tight">
                      Your AI Admission Roadmap
                    </h2>

                    <p className="mt-2 max-w-3xl text-slate-500 dark:text-slate-400">
                      A personalized strategy designed around
                      your current profile and admission goals.
                    </p>

                  </div>

                  <div className="flex flex-wrap gap-3">

                    <button
                      onClick={handleSavePlan}
                      disabled={saving}
                      className="
                        rounded-xl
                        bg-green-600
                        px-5
                        py-3
                        text-sm
                        font-bold
                        text-white
                        shadow-lg
                        transition
                        hover:bg-green-700
                        disabled:bg-slate-400
                      "
                    >
                      {saving
                        ? "Saving..."
                        : "💾 Save Plan"}
                    </button>

                    <button
                      onClick={downloadPDF}
                      disabled={exportingPDF}
                      className="
                        rounded-xl
                        bg-blue-600
                        px-5
                        py-3
                        text-sm
                        font-bold
                        text-white
                        shadow-lg
                        transition
                        hover:bg-blue-700
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      {exportingPDF
                        ? "Exporting..."
                        : "📄 Export PDF"}
                    </button>

                    <button
                      onClick={resetPlan}
                      className="
                        rounded-xl
                        border
                        border-slate-200
                        dark:border-slate-700
                        bg-white
                        dark:bg-slate-900
                        px-5
                        py-3
                        text-sm
                        font-bold
                        transition
                        hover:bg-slate-100
                        dark:hover:bg-slate-800
                      "
                    >
                      🔄 New Plan
                    </button>

                  </div>

                </div>

                <div className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-8 shadow-2xl">

                  <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                    <div className="text-white">

                      <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-100">
                        Your Target
                      </p>

                      <h3 className="mt-2 text-3xl font-black">
                        {formData.dreamUniversity ||
                          "Your Dream University"}
                      </h3>

                      <p className="mt-2 text-blue-100">
                        {formData.major ||
                          "Your Intended Major"}
                      </p>

                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

                      {[
                        [
                          "Class",
                          formData.currentClass || "—",
                        ],
                        [
                          "Score",
                          formData.percentage || "—",
                        ],
                        [
                          "SAT",
                          formData.sat || "—",
                        ],
                        [
                          "Major",
                          formData.major || "—",
                        ],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="rounded-2xl bg-white/10 p-4 text-white backdrop-blur-sm"
                        >
                          <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">
                            {label}
                          </p>

                          <p className="mt-1 font-black">
                            {value}
                          </p>
                        </div>
                      ))}

                    </div>

                  </div>

                </div>

                <div className="grid gap-8 lg:grid-cols-2">

                  <ListCard
                    icon="💪"
                    title="Your Strengths"
                    subtitle="Areas already working in your favor"
                    items={plan.strengths}
                    variant="green"
                  />

                  <ListCard
                    icon="📈"
                    title="Priority Improvements"
                    subtitle="The areas where additional progress can strengthen your application"
                    items={plan.improvements}
                    variant="red"
                  />

                </div>

                <SectionCard
                  icon="🗺️"
                  title="Personalized Roadmap"
                  subtitle="Your recommended sequence of actions for building a stronger application."
                >

                  <div className="pt-1">

                    {Array.isArray(plan.roadmap) &&
                    plan.roadmap.length > 0 ? (
                      plan.roadmap.map(
                        (step, index) => (
                          <RoadmapStep
                            key={index}
                            step={step}
                            index={index}
                          />
                        )
                      )
                    ) : (
                      <p className="text-slate-500 dark:text-slate-400">
                        No roadmap was returned.
                      </p>
                    )}

                  </div>

                </SectionCard>

                <div className="rounded-3xl border border-amber-200 dark:border-amber-900 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 p-8 shadow-sm">

                  <div className="flex items-start gap-5">

                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-2xl">
                      🎓
                    </div>

                    <div>

                      <h2 className="text-2xl font-black text-amber-700 dark:text-amber-400">
                        Final Advice
                      </h2>

                      <p className="mt-4 leading-8 text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                        {plan.finalAdvice ||
                          "Continue building meaningful achievements and strengthening your application strategically."}
                      </p>

                    </div>

                  </div>

                </div>

                <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 p-8 text-white shadow-2xl sm:p-10">

                  <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">

                    <div className="max-w-3xl">

                      <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-2xl">
                          🚀
                        </div>

                        <h3 className="text-2xl font-black">
                          Turn the roadmap into action.
                        </h3>

                      </div>

                      <p className="mt-4 leading-8 text-slate-300">
                        Your roadmap is only valuable if you
                        execute it. Use these recommendations
                        to guide your projects, academics,
                        extracurricular activities and
                        application preparation over the
                        coming months.
                      </p>

                    </div>

                    <button
                      onClick={handleSavePlan}
                      disabled={saving}
                      className="
                        flex-shrink-0
                        rounded-2xl
                        bg-white
                        px-7
                        py-4
                        font-black
                        text-slate-900
                        shadow-xl
                        transition
                        hover:bg-slate-100
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                      "
                    >
                      {saving
                        ? "Saving..."
                        : "💾 Save My Roadmap"}
                    </button>

                  </div>

                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">

                  <p className="text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
                    💡 This roadmap is an AI-generated
                    strategic recommendation based on the
                    information you provided. It is designed
                    to help you prioritize your preparation,
                    not to guarantee admission to any
                    university.
                  </p>

                </div>

              </div>
            )}

          </main>

        </div>

      </div>

    </div>
  );
}
