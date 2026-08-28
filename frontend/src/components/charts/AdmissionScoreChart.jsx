import { motion } from "framer-motion";
import {
  CircularProgressbar,
  buildStyles,
} from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function AdmissionScoreChart({ score }) {
  const level =
    score >= 90
      ? "Excellent"
      : score >= 75
      ? "Very Strong"
      : score >= 60
      ? "Competitive"
      : "Needs Improvement";

  const recommendation =
    score >= 90
      ? "You're highly competitive for top universities."
      : score >= 75
      ? "Strengthen extracurriculars for maximum impact."
      : score >= 60
      ? "Improve essays and resume to increase your chances."
      : "Focus on academics and AI recommendations.";

  return (
    <div className="w-full min-w-0">

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <div
        className="
          grid
          w-full
          min-w-0
          items-center
          gap-8
          2xl:grid-cols-[220px_minmax(0,1fr)]
          2xl:gap-10
        "
      >

        {/* =================================================
            SCORE CIRCLE
        ================================================== */}

        <motion.div
          initial={{
            scale: 0.8,
            opacity: 0,
          }}
          whileInView={{
            scale: 1,
            opacity: 1,
          }}
          transition={{
            duration: 0.7,
          }}
          viewport={{
            once: true,
          }}
          className="
            mx-auto
            w-52
            max-w-full
            sm:w-56
            2xl:w-52
          "
        >
          <CircularProgressbar
            value={score}
            text={`${score}%`}
            strokeWidth={10}
            styles={buildStyles({
              pathColor: "#2563eb",
              trailColor: "#e5e7eb",
              textColor: "#2563eb",
              textSize: "16px",
            })}
          />
        </motion.div>

        {/* =================================================
            AI EVALUATION
        ================================================== */}

        <motion.div
          initial={{
            x: 40,
            opacity: 0,
          }}
          whileInView={{
            x: 0,
            opacity: 1,
          }}
          transition={{
            duration: 0.6,
          }}
          viewport={{
            once: true,
          }}
          className="
            w-full
            min-w-0
            max-w-full
          "
        >

          {/* AI Evaluation Badge */}

          <span
            className="
              inline-flex
              max-w-full
              items-center
              rounded-full
              bg-blue-100
              px-4
              py-2
              text-sm
              font-semibold
              text-blue-700
              dark:bg-blue-900/40
              dark:text-blue-300
            "
          >
            AI Evaluation
          </span>

          {/* Level */}

          <h2
            className="
              mt-5
              max-w-full
              break-words
              text-3xl
              font-black
              leading-tight
              text-slate-900
              dark:text-white
              sm:text-4xl
            "
          >
            {level}
          </h2>

          {/* Recommendation */}

          <p
            className="
              mt-4
              max-w-full
              break-words
              text-base
              leading-7
              text-slate-500
              dark:text-slate-400
            "
          >
            {recommendation}
          </p>

          {/* =================================================
              PROGRESS ROWS
          ================================================== */}

          <div className="mt-7 w-full min-w-0 space-y-4">

            <ProgressRow
              label="Academics"
              value={90}
            />

            <ProgressRow
              label="Extracurriculars"
              value={78}
            />

            <ProgressRow
              label="Essays"
              value={82}
            />

            <ProgressRow
              label="Resume"
              value={86}
            />

          </div>

        </motion.div>
      </div>
    </div>
  );
}


/* ============================================================
   PROGRESS ROW
============================================================ */

function ProgressRow({
  label,
  value,
}) {
  return (
    <div className="w-full min-w-0">

      {/* Label + Percentage */}

      <div className="mb-2 flex min-w-0 items-center justify-between gap-4">

        <span
          className="
            min-w-0
            truncate
            font-medium
            text-slate-700
            dark:text-slate-300
          "
        >
          {label}
        </span>

        <span
          className="
            shrink-0
            font-bold
            text-blue-600
            dark:text-blue-400
          "
        >
          {value}%
        </span>

      </div>

      {/* Progress Bar */}

      <div
        className="
          h-3
          w-full
          overflow-hidden
          rounded-full
          bg-slate-200
          dark:bg-slate-700
        "
      >
        <motion.div
          initial={{
            width: 0,
          }}
          whileInView={{
            width: `${value}%`,
          }}
          transition={{
            duration: 1,
          }}
          viewport={{
            once: true,
          }}
          className="
            h-full
            rounded-full
            bg-gradient-to-r
            from-blue-500
            to-cyan-400
          "
        />
      </div>

    </div>
  );
}