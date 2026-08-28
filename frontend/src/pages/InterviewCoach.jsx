import { useMemo, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import {
  Mic,
  MessageSquare,
  Sparkles,
  Target,
  BrainCircuit,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import API_BASE_URL from "../config";
import AILoader from "../components/AILoader";

// ============================================================
// NOTIFICATION SERVICE
// ============================================================

import { createNotification } from "../services/notificationService";

// ============================================================
// INTERVIEW COMPONENTS
// ============================================================

import InterviewHero from "../components/interview/InterviewHero";
import InterviewSetup from "../components/interview/InterviewSetup";
import InterviewQuestionCard from "../components/interview/InterviewQuestionCard";
import InterviewAnswerBox from "../components/interview/InterviewAnswerBox";
import InterviewScoreGrid from "../components/interview/InterviewScoreGrid";
import InterviewStrengths from "../components/interview/InterviewStrengths";
import InterviewWeaknesses from "../components/interview/InterviewWeaknesses";
import InterviewImprovedAnswer from "../components/interview/InterviewImprovedAnswer";
import InterviewFeedback from "../components/interview/InterviewFeedback";
import InterviewTips from "../components/interview/InterviewTips";
import InterviewNextSteps from "../components/interview/InterviewNextSteps";
import InterviewEmptyState from "../components/interview/InterviewEmptyState";
import InterviewDisclaimer from "../components/interview/InterviewDisclaimer";
import InterviewFooter from "../components/interview/InterviewFooter";
import VoiceInterviewPanel from "../components/interview/VoiceInterviewPanel";

// ============================================================
// QUESTION BANK
// ============================================================

const defaultQuestions = {
  Harvard: "Tell me about yourself.",

  MIT: "Why do you want to study Computer Science at MIT?",

  Stanford:
    "Describe a problem you've solved creatively.",

  Princeton:
    "Tell us about a challenge that changed you.",

  Yale:
    "What inspires your curiosity?",

  "General College Interview":
    "Tell me about yourself.",
};

// ============================================================
// MODE CONFIG
// ============================================================

const modeConfig = {
  text: {
    label: "Text Interview",
    description: "Practice thoughtful written responses",
    icon: MessageSquare,
  },

  voice: {
    label: "Voice Interview",
    description: "Practice speaking naturally under pressure",
    icon: Mic,
  },
};

// ============================================================
// SMALL STAT CARD
// ============================================================

function InterviewStat({
  icon: Icon,
  label,
  value,
  accent = "blue",
}) {
  const accents = {
    blue:
      "bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/10",

    violet:
      "bg-violet-500/10 text-violet-500 dark:text-violet-400 border-violet-500/10",

    emerald:
      "bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/10",
  };

  return (
    <div
      className={`
        group
        rounded-2xl
        border
        border-slate-200
        bg-white
        p-4
        shadow-sm
        backdrop-blur-sm
        transition-all
        duration-300
        hover:-translate-y-0.5
        hover:shadow-md

        dark:border-slate-800
        dark:bg-white/[0.035]

        ${accents[accent]}
      `}
    >
      <div className="flex items-center gap-3">

        <div
          className="
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            bg-current/10
          "
        >
          <Icon
            size={18}
            strokeWidth={2.2}
          />
        </div>

        <div className="min-w-0">

          <p
            className="
              text-[10px]
              font-bold
              uppercase
              tracking-[0.16em]
              text-slate-500
            "
          >
            {label}
          </p>

          <p
            className="
              mt-1
              truncate
              text-sm
              font-extrabold
              text-slate-900

              dark:text-white
            "
          >
            {value}
          </p>

        </div>
      </div>
    </div>
  );
}

// ============================================================
// MODE SWITCHER
// ============================================================

function InterviewModeSwitcher({
  mode,
  setMode,
}) {
  return (
    <section
      className="
        relative
        overflow-hidden
        rounded-[2rem]
        border
        border-slate-200
        bg-white
        p-2
        shadow-sm

        dark:border-slate-800
        dark:bg-[#0b1224]
        dark:shadow-[0_20px_80px_rgba(0,0,0,0.25)]
      "
    >
      <div
        className="
          pointer-events-none
          absolute
          inset-0
          bg-gradient-to-r
          from-blue-500/[0.03]
          via-violet-500/[0.04]
          to-cyan-500/[0.03]
        "
      />

      <div className="relative grid grid-cols-2 gap-2">

        {Object.entries(modeConfig).map(
          ([key, config]) => {
            const Icon = config.icon;
            const active = mode === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`
                  group
                  relative
                  overflow-hidden
                  rounded-[1.5rem]
                  px-5
                  py-4
                  text-left
                  transition-all
                  duration-300

                  ${
                    active
                      ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-xl shadow-blue-900/30"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.04] dark:hover:text-white"
                  }
                `}
              >

                {active && (
                  <div
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      bg-white/[0.04]
                    "
                  />
                )}

                <div className="relative flex items-center gap-4">

                  <div
                    className={`
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      rounded-xl

                      ${
                        active
                          ? "bg-white/10 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:text-white"
                      }
                    `}
                  >
                    <Icon size={20} />
                  </div>

                  <div>

                    <p className="text-sm font-extrabold">
                      {config.label}
                    </p>

                    <p
                      className={`
                        mt-1
                        text-xs

                        ${
                          active
                            ? "text-blue-100"
                            : "text-slate-500 dark:text-slate-500"
                        }
                      `}
                    >
                      {config.description}
                    </p>

                  </div>

                </div>
              </button>
            );
          }
        )}

      </div>
    </section>
  );
}

// ============================================================
// TEXT WORKSPACE HEADER
// ============================================================

function WorkspaceHeader({
  university,
}) {
  return (
    <div
      className="
        mb-8
        flex
        flex-col
        gap-5
        sm:flex-row
        sm:items-end
        sm:justify-between
      "
    >
      <div>

        <div
          className="
            mb-3
            inline-flex
            items-center
            gap-2
            rounded-full
            border
            border-blue-500/10
            bg-blue-500/[0.07]
            px-3
            py-1.5
            text-[10px]
            font-extrabold
            uppercase
            tracking-[0.16em]
            text-blue-500
            dark:text-blue-400
          "
        >
          <span
            className="
              h-1.5
              w-1.5
              animate-pulse
              rounded-full
              bg-emerald-400
            "
          />

          AI interview workspace
        </div>

        <h2
          className="
            text-2xl
            font-extrabold
            tracking-tight
            text-slate-900

            dark:text-white

            sm:text-3xl
          "
        >
          Practice with purpose.
        </h2>

        <p
          className="
            mt-2
            max-w-2xl
            text-sm
            leading-6
            text-slate-500

            dark:text-slate-400
          "
        >
          Build stronger answers for{" "}

          <span
            className="
              font-bold
              text-slate-800

              dark:text-slate-200
            "
          >
            {university}
          </span>{" "}

          through structured AI feedback.
        </p>

      </div>

      <div
        className="
          flex
          items-center
          gap-2
          rounded-xl
          border
          border-slate-200
          bg-slate-50
          px-3
          py-2

          dark:border-slate-800
          dark:bg-slate-900/70
        "
      >

        <div
          className="
            flex
            h-7
            w-7
            items-center
            justify-center
            rounded-lg
            bg-emerald-500/10
            text-emerald-500

            dark:text-emerald-400
          "
        >
          <ShieldCheck size={15} />
        </div>

        <span
          className="
            text-xs
            font-bold
            text-slate-500

            dark:text-slate-400
          "
        >
          AI-powered evaluation
        </span>

      </div>
    </div>
  );
}

// ============================================================
// REVIEW HEADER
// ============================================================

function ReviewHeader({
  score,
}) {
  const safeScore =
    Number.isFinite(Number(score))
      ? Math.max(
          0,
          Math.min(
            100,
            Number(score)
          )
        )
      : 0;

  return (
    <div
      className="
        mb-8
        overflow-hidden
        rounded-[2rem]
        border
        border-emerald-500/10
        bg-gradient-to-br
        from-emerald-500/[0.08]
        via-white
        to-blue-500/[0.05]
        p-6

        dark:via-slate-900

        sm:p-8
      "
    >
      <div
        className="
          flex
          flex-col
          gap-6
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        <div>

          <div
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-emerald-500/20
              bg-emerald-500/10
              px-3
              py-1.5
              text-[10px]
              font-extrabold
              uppercase
              tracking-[0.16em]
              text-emerald-600

              dark:text-emerald-400
            "
          >
            <Sparkles size={12} />

            Evaluation complete
          </div>

          <h3
            className="
              mt-4
              text-2xl
              font-extrabold
              text-slate-900

              dark:text-white
            "
          >
            Your interview analysis is ready
          </h3>

          <p
            className="
              mt-2
              max-w-xl
              text-sm
              leading-6
              text-slate-500

              dark:text-slate-400
            "
          >
            EduBridgeAI analyzed your response across
            communication, clarity, confidence,
            authenticity and leadership.
          </p>

        </div>

        <div
          className="
            flex
            h-28
            w-28
            flex-shrink-0
            flex-col
            items-center
            justify-center
            rounded-full
            border-8
            border-emerald-500/20
            bg-slate-100
            shadow-2xl

            dark:bg-slate-950
          "
        >
          <span
            className="
              text-3xl
              font-black
              text-slate-900

              dark:text-white
            "
          >
            {safeScore}
          </span>

          <span
            className="
              text-[9px]
              font-bold
              uppercase
              tracking-widest
              text-slate-500
            "
          >
            Overall
          </span>
        </div>

      </div>
    </div>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function InterviewCoach() {

  // ==========================================================
  // STATE
  // ==========================================================

  const [
    mode,
    setMode,
  ] = useState("text");

  const [
    university,
    setUniversity,
  ] = useState("Harvard");

  const [
    question,
    setQuestion,
  ] = useState(
    defaultQuestions.Harvard
  );

  const [
    answer,
    setAnswer,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    review,
    setReview,
  ] = useState(null);

  const [
    questionNumber,
    setQuestionNumber,
  ] = useState(1);

  const totalQuestions = 10;

  // ==========================================================
  // DERIVED
  // ==========================================================

  const progress = useMemo(() => {
    return Math.min(
      100,
      Math.round(
        (questionNumber /
          totalQuestions) *
          100
      )
    );
  }, [questionNumber]);

  // ==========================================================
  // UNIVERSITY CHANGE
  // ==========================================================

  function handleUniversityChange(
    value
  ) {
    setUniversity(value);

    setQuestion(
      defaultQuestions[value] ||
        defaultQuestions[
          "General College Interview"
        ]
    );

    setAnswer("");
    setReview(null);
    setQuestionNumber(1);
  }

  // ==========================================================
  // EVALUATE ANSWER
  // ==========================================================

  async function evaluateAnswer() {

    if (!answer.trim()) {
      toast.error(
        "Please answer the interview question first."
      );

      return;
    }

    // --------------------------------------------------------
    // IMPORTANT:
    // Capture the authenticated user once.
    // This prevents repeated auth.currentUser lookups during
    // the same async operation.
    // --------------------------------------------------------

    const user = auth.currentUser;

    if (!user) {
      toast.error(
        "Please sign in before starting an interview."
      );

      return;
    }

    try {

      setLoading(true);

      // ------------------------------------------------------
      // AI EVALUATION
      // ------------------------------------------------------

      const response =
        await axios.post(
          `${API_BASE_URL}/interview-coach`,
          {
            university,
            question,
            answer: answer.trim(),
          },
          {
            timeout: 60000,
          }
        );

      const data =
        response?.data;

      if (!data) {
        throw new Error(
          "The AI returned an empty evaluation."
        );
      }

      // ------------------------------------------------------
      // STORE REVIEW IN UI
      // ------------------------------------------------------

      setReview(data);

      // ------------------------------------------------------
      // NORMALIZED SCORES
      // ------------------------------------------------------

      const overallScore =
        Number(data.overallScore) || 0;

      const confidence =
        Number(data.confidence) || 0;

      const clarity =
        Number(data.clarity) || 0;

      const authenticity =
        Number(data.authenticity) || 0;

      const leadership =
        Number(data.leadership) || 0;

      const communication =
        Number(data.communication) || 0;

      // ------------------------------------------------------
      // SAVE INTERVIEW TO FIRESTORE
      // ------------------------------------------------------

      await addDoc(
        collection(
          db,
          "users",
          user.uid,
          "interviews"
        ),
        {
          type: "text",
          mode: "text",

          university,

          question,

          answer: answer.trim(),

          overallScore,

          confidence,

          clarity,

          authenticity,

          leadership,

          communication,

          strengths:
            Array.isArray(
              data.strengths
            )
              ? data.strengths
              : [],

          weaknesses:
            Array.isArray(
              data.weaknesses
            )
              ? data.weaknesses
              : [],

          improvedAnswer:
            data.improvedAnswer ||
            "",

          feedback:
            data.feedback ||
            "",

          nextQuestion:
            data.nextQuestion ||
            "",

          createdAt:
            serverTimestamp(),
        }
      );

      // ------------------------------------------------------
      // CREATE NOTIFICATION
      // ------------------------------------------------------
      //
      // IMPORTANT:
      //
      // Do NOT directly use addDoc() here for notifications.
      //
      // createNotification() handles the notification path:
      //
      // users/{uid}/notifications
      //
      // It also automatically adds:
      // - icon
      // - color
      // - priority
      // - read: false
      // - createdAt
      //
      // ------------------------------------------------------

      try {

        await createNotification({

          // Explicitly use the authenticated user
          // captured at the beginning of the operation.
          uid: user.uid,

          title:
            "Interview Evaluation Complete",

          description:
            `Your ${university} interview response has been evaluated. ` +
            `Your overall score is ${overallScore}/100.`,

          category:
            "Interview",

          priority:
            "success",

          link:
            "/interview-coach",
        });

        console.log(
          "Interview notification created successfully."
        );

      } catch (
        notificationError
      ) {

        // ----------------------------------------------------
        // IMPORTANT:
        //
        // Notification failure should NEVER make an otherwise
        // successful AI interview evaluation fail.
        // ----------------------------------------------------

        console.error(
          "Failed to create interview notification:",
          notificationError
        );

      }

      // ------------------------------------------------------
      // SUCCESS
      // ------------------------------------------------------

      toast.success(
        "Your interview response has been evaluated."
      );

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    } catch (error) {

      console.error(
        "Interview evaluation error:",
        error
      );

      const message =
        error?.response?.data?.error ||
        error?.message ||
        "Interview evaluation failed.";

      toast.error(message);

    } finally {

      setLoading(false);

    }
  }

  // ==========================================================
  // NEXT QUESTION
  // ==========================================================

  function nextQuestion() {

    const next =
      review?.nextQuestion ||
      "Tell me about an experience that demonstrates your leadership.";

    setQuestion(next);

    setAnswer("");

    setReview(null);

    setQuestionNumber(
      (current) =>
        Math.min(
          current + 1,
          totalQuestions
        )
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ==========================================================
  // RESET
  // ==========================================================

  function resetInterview() {

    setQuestion(
      defaultQuestions[
        university
      ] ||
        defaultQuestions[
          "General College Interview"
        ]
    );

    setAnswer("");

    setReview(null);

    setQuestionNumber(1);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    toast.success(
      "Interview session reset."
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <>
      {/* =====================================================
          AI LOADER
      ===================================================== */}

      {loading && <AILoader />}

      {/* =====================================================
          PAGE
      ===================================================== */}

      <main
        className="
          min-h-screen
          bg-slate-50
          text-slate-900
          transition-colors
          duration-300

          dark:bg-[#020617]
          dark:text-white
        "
      >

        {/* ===================================================
            BACKGROUND
        =================================================== */}

        <div
          className="
            pointer-events-none
            fixed
            inset-0
            overflow-hidden
          "
        >

          <div
            className="
              absolute
              -left-40
              top-20
              h-96
              w-96
              rounded-full
              bg-blue-600/[0.05]
              blur-3xl

              dark:bg-blue-600/[0.06]
            "
          />

          <div
            className="
              absolute
              right-0
              top-1/3
              h-[30rem]
              w-[30rem]
              rounded-full
              bg-violet-600/[0.04]
              blur-3xl

              dark:bg-violet-600/[0.05]
            "
          />

          <div
            className="
              absolute
              bottom-0
              left-1/3
              h-80
              w-80
              rounded-full
              bg-cyan-500/[0.025]
              blur-3xl

              dark:bg-cyan-500/[0.035]
            "
          />

        </div>

        {/* ===================================================
            CONTENT
        =================================================== */}

        <div
          className="
            relative
            mx-auto
            max-w-7xl
            px-4
            py-6
            sm:px-6
            lg:px-8
            lg:py-8
          "
        >

          {/* =================================================
              HERO
          ================================================= */}

          <InterviewHero />

          {/* =================================================
              TOP STATS
          ================================================= */}

          <section
            className="
              mt-6
              grid
              gap-4
              sm:grid-cols-3
            "
          >

            <InterviewStat
              icon={Target}
              label="Target"
              value={university}
              accent="blue"
            />

            <InterviewStat
              icon={BrainCircuit}
              label="Questions"
              value={`${questionNumber} / ${totalQuestions}`}
              accent="violet"
            />

            <InterviewStat
              icon={Zap}
              label="Progress"
              value={`${progress}% session progress`}
              accent="emerald"
            />

          </section>

          {/* =================================================
              MODE
          ================================================= */}

          <div className="mt-6">

            <InterviewModeSwitcher
              mode={mode}
              setMode={(value) => {

                setMode(value);

                setReview(null);

                setAnswer("");

              }}
            />

          </div>

          {/* =================================================
              WORKSPACE
          ================================================= */}

          <section
            className="
              mt-6
              overflow-hidden
              rounded-[2rem]
              border
              border-slate-200
              bg-white
              shadow-xl

              dark:border-slate-800
              dark:bg-[#080f20]
              dark:shadow-[0_30px_100px_rgba(0,0,0,0.3)]
            "
          >

            {/* TOP LINE */}

            <div
              className="
                h-px
                w-full
                bg-gradient-to-r
                from-transparent
                via-blue-500/60
                to-transparent
              "
            />

            <div
              className="
                p-5
                sm:p-7
                lg:p-10
              "
            >

              {/* =================================================
                  VOICE MODE
              ================================================= */}

              {mode === "voice" ? (

                <>
                  <div className="mb-8">

                    <div
                      className="
                        mb-3
                        inline-flex
                        items-center
                        gap-2
                        rounded-full
                        border
                        border-violet-500/20
                        bg-violet-500/10
                        px-3
                        py-1.5
                        text-[10px]
                        font-extrabold
                        uppercase
                        tracking-[0.16em]
                        text-violet-600

                        dark:text-violet-400
                      "
                    >
                      <Mic size={12} />

                      Live voice practice
                    </div>

                    <h2
                      className="
                        text-2xl
                        font-extrabold
                        text-slate-900

                        dark:text-white

                        sm:text-3xl
                      "
                    >
                      Practice speaking with confidence.
                    </h2>

                    <p
                      className="
                        mt-2
                        max-w-2xl
                        text-sm
                        leading-6
                        text-slate-500

                        dark:text-slate-400
                      "
                    >
                      Answer naturally while EduBridgeAI
                      listens, evaluates your response and
                      helps you improve.
                    </p>

                  </div>

                  <VoiceInterviewPanel
                    university={university}
                  />
                </>

              ) : (

                <>
                  {/* =========================================
                      TEXT WORKSPACE HEADER
                  ========================================= */}

                  <WorkspaceHeader
                    university={university}
                  />

                  {/* =========================================
                      SETUP
                  ========================================= */}

                  <InterviewSetup
                    university={university}
                    setUniversity={
                      handleUniversityChange
                    }
                  />

                  {/* =========================================
                      QUESTION
                  ========================================= */}

                  <div className="mt-8">

                    <InterviewQuestionCard
                      question={question}
                      currentQuestion={
                        questionNumber
                      }
                      totalQuestions={
                        totalQuestions
                      }
                    />

                  </div>

                  {/* =========================================
                      ANSWER
                  ========================================= */}

                  <div className="mt-8">

                    <InterviewAnswerBox
                      answer={answer}
                      setAnswer={setAnswer}
                      onSubmit={
                        evaluateAnswer
                      }
                      loading={loading}
                    />

                  </div>

                  {/* =========================================
                      REVIEW
                  ========================================= */}

                  {review ? (

                    <div className="mt-12">

                      <ReviewHeader
                        score={
                          review.overallScore
                        }
                      />

                      {/* SCORE GRID */}

                      <InterviewScoreGrid
                        review={review}
                      />

                      {/* STRENGTHS */}

                      <div className="mt-8">

                        <InterviewStrengths
                          strengths={
                            review.strengths
                          }
                        />

                      </div>

                      {/* WEAKNESSES */}

                      <div className="mt-6">

                        <InterviewWeaknesses
                          weaknesses={
                            review.weaknesses
                          }
                        />

                      </div>

                      {/* IMPROVED ANSWER */}

                      <div className="mt-6">

                        <InterviewImprovedAnswer
                          improvedAnswer={
                            review.improvedAnswer
                          }
                        />

                      </div>

                      {/* FEEDBACK */}

                      <div className="mt-6">

                        <InterviewFeedback
                          feedback={
                            review.feedback
                          }
                        />

                      </div>

                      {/* TIPS */}

                      <div className="mt-6">

                        <InterviewTips />

                      </div>

                      {/* NEXT STEPS */}

                      <div className="mt-6">

                        <InterviewNextSteps />

                      </div>

                      {/* =====================================
                          NEXT / RESET
                      ===================================== */}

                      <div
                        className="
                          mt-10
                          grid
                          gap-3
                          sm:grid-cols-2
                        "
                      >

                        <button
                          type="button"
                          onClick={
                            nextQuestion
                          }
                          className="
                            group
                            flex
                            items-center
                            justify-center
                            gap-2
                            rounded-2xl
                            bg-gradient-to-r
                            from-blue-600
                            via-indigo-600
                            to-violet-600
                            px-6
                            py-4
                            text-sm
                            font-extrabold
                            text-white
                            shadow-xl
                            shadow-blue-900/20
                            transition-all
                            duration-300
                            hover:-translate-y-0.5
                            hover:shadow-2xl
                          "
                        >

                          Next Question

                          <ChevronRight
                            size={18}
                            className="
                              transition-transform
                              group-hover:translate-x-1
                            "
                          />

                        </button>

                        <button
                          type="button"
                          onClick={
                            resetInterview
                          }
                          className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            rounded-2xl
                            border
                            border-slate-200
                            bg-slate-100
                            px-6
                            py-4
                            text-sm
                            font-extrabold
                            text-slate-600
                            transition-all
                            duration-300
                            hover:border-slate-300
                            hover:bg-slate-200
                            hover:text-slate-900

                            dark:border-slate-700
                            dark:bg-slate-900
                            dark:text-slate-300
                            dark:hover:border-slate-600
                            dark:hover:bg-slate-800
                            dark:hover:text-white
                          "
                        >

                          <RotateCcw
                            size={17}
                          />

                          Restart Interview

                        </button>

                      </div>

                    </div>

                  ) : (

                    <div className="mt-10">

                      <InterviewEmptyState />

                    </div>

                  )}

                </>

              )}

            </div>

          </section>

          {/* =================================================
              TRUST / PRODUCT VALUE
          ================================================= */}

          <section
            className="
              mt-6
              grid
              gap-4
              md:grid-cols-3
            "
          >

            {/* STRUCTURED EVALUATION */}

            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-5
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-blue-500/20

                dark:border-slate-800
                dark:bg-[#080f20]
              "
            >

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-blue-500/10
                  text-blue-500

                  dark:text-blue-400
                "
              >
                <BrainCircuit size={19} />
              </div>

              <h3
                className="
                  mt-4
                  text-sm
                  font-extrabold
                  text-slate-900

                  dark:text-white
                "
              >
                Structured evaluation
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Responses are analyzed across multiple
                dimensions rather than reduced to a single
                generic score.
              </p>

            </div>

            {/* ACTIONABLE FEEDBACK */}

            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-5
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-violet-500/20

                dark:border-slate-800
                dark:bg-[#080f20]
              "
            >

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-violet-500/10
                  text-violet-500

                  dark:text-violet-400
                "
              >
                <Sparkles size={19} />
              </div>

              <h3
                className="
                  mt-4
                  text-sm
                  font-extrabold
                  text-slate-900

                  dark:text-white
                "
              >
                Actionable feedback
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Turn every practice response into a concrete
                opportunity to improve.
              </p>

            </div>

            {/* APPLICATION */}

            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-5
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-0.5
                hover:border-emerald-500/20

                dark:border-slate-800
                dark:bg-[#080f20]
              "
            >

              <div
                className="
                  flex
                  h-10
                  w-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-emerald-500/10
                  text-emerald-500

                  dark:text-emerald-400
                "
              >
                <ShieldCheck size={19} />
              </div>

              <h3
                className="
                  mt-4
                  text-sm
                  font-extrabold
                  text-slate-900

                  dark:text-white
                "
              >
                Built around your application
              </h3>

              <p
                className="
                  mt-2
                  text-xs
                  leading-5
                  text-slate-500
                "
              >
                Practice is connected to your selected
                university and your broader admissions journey.
              </p>

            </div>

          </section>

          {/* =================================================
              DISCLAIMER
          ================================================= */}

          <div className="mt-6">

            <InterviewDisclaimer />

          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div className="mt-6">

            <InterviewFooter />

          </div>

        </div>
      </main>
    </>
  );
}