import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { auth } from "../../firebase";
import { updateApplication } from "../../services/applicationService";

export default function DashboardApplications({
  applications = [],
}) {
  const [localApplications, setLocalApplications] = useState(
    Array.isArray(applications) ? applications : []
  );

  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [editingApplication, setEditingApplication] =
    useState(null);

  useEffect(() => {
    setLocalApplications(
      Array.isArray(applications) ? applications : []
    );
  }, [applications]);

  function handleView(application) {
    setSelectedApplication(application);
  }

  function handleEdit(application) {
    setEditingApplication({
      ...application,
    });
  }

  function handleCloseModals() {
    setSelectedApplication(null);
    setEditingApplication(null);
  }

  async function handleSaveEdit(updatedApplication) {
    try {
      if (!auth.currentUser) {
        alert("Please login first.");
        return;
      }

      if (!updatedApplication?.id) {
        alert("Application ID is missing.");
        return;
      }

      const cleanedApplication = {
        ...updatedApplication,

        university:
          updatedApplication.university?.trim() || "",

        country:
          updatedApplication.country?.trim() || "",

        deadline:
          updatedApplication.deadline || "",

        status:
          updatedApplication.status || "Not Started",

        priority:
          updatedApplication.priority || "Medium",

        essay:
          updatedApplication.essay || "Not Started",

        resume:
          updatedApplication.resume || "Not Started",

        recommendation:
          updatedApplication.recommendation ||
          "Not Started",

        sat:
          updatedApplication.sat || "Not Submitted",

        notes:
          updatedApplication.notes?.trim() || "",
      };

      await updateApplication(
        auth.currentUser.uid,
        updatedApplication.id,
        cleanedApplication
      );

      setLocalApplications((previous) =>
        previous.map((application) =>
          application.id === updatedApplication.id
            ? {
                ...application,
                ...cleanedApplication,
              }
            : application
        )
      );

      setEditingApplication(null);

      // Keep dashboard data visually updated immediately.
      setSelectedApplication({
        ...cleanedApplication,
      });

      alert("Application updated successfully.");
    } catch (error) {
      console.error(
        "Dashboard application update error:",
        error
      );

      alert(
        "Failed to update the application. Please try again."
      );
    }
  }

  return (
    <>
      <section className="mb-16">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-8">

          <div>

            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              🎓 University Applications
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Track every university throughout your admission journey.
            </p>

          </div>

          <Link
            to="/application-tracker"
            className="
              inline-flex
              items-center
              justify-center
              rounded-2xl
              bg-blue-600
              px-6
              py-3
              text-white
              font-semibold
              shadow-lg
              shadow-blue-600/20
              hover:bg-blue-700
              hover:-translate-y-0.5
              transition-all
            "
          >
            Open Tracker →
          </Link>

        </div>

        {/* =====================================================
            EMPTY STATE
        ====================================================== */}

        {localApplications.length === 0 ? (

          <div
            className="
              rounded-3xl
              border
              border-slate-200
              dark:border-slate-800
              bg-white
              dark:bg-slate-900
              p-16
              text-center
              shadow-xl
            "
          >

            <div className="text-8xl">
              🎓
            </div>

            <h3 className="mt-8 text-4xl font-bold text-slate-900 dark:text-white">
              No Applications Yet
            </h3>

            <p className="mt-5 text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              Start building your college list and monitor every application from
              submission to final decision.
            </p>

            <Link
              to="/college-recommendation"
              className="
                inline-flex
                mt-10
                rounded-2xl
                bg-gradient-to-r
                from-blue-600
                to-indigo-700
                px-8
                py-4
                font-bold
                text-white
                shadow-xl
                hover:scale-105
                transition
              "
            >
              Find Universities
            </Link>

          </div>

        ) : (

          /* =====================================================
             APPLICATION GRID
          ====================================================== */

          <div className="grid gap-7 lg:grid-cols-2">

            {localApplications
              .slice(0, 6)
              .map((app, index) => (

                <ApplicationCard
                  key={app.id || index}
                  app={app}
                  index={index}
                  onView={handleView}
                  onEdit={handleEdit}
                />

              ))}

          </div>

        )}

      </section>

      {/* =======================================================
          VIEW MODAL
      ======================================================== */}

      <AnimatePresence>
        {selectedApplication && (
          <ApplicationViewModal
            application={selectedApplication}
            onClose={() =>
              setSelectedApplication(null)
            }
            onEdit={() => {
              const application =
                selectedApplication;

              setSelectedApplication(null);

              handleEdit(application);
            }}
          />
        )}
      </AnimatePresence>

      {/* =======================================================
          EDIT MODAL
      ======================================================== */}

      <AnimatePresence>
        {editingApplication && (
          <ApplicationEditModal
            application={editingApplication}
            onClose={() =>
              setEditingApplication(null)
            }
            onSave={handleSaveEdit}
          />
        )}
      </AnimatePresence>
    </>
  );
}


/* ============================================================
   APPLICATION CARD
============================================================ */

function ApplicationCard({
  app,
  index,
  onView,
  onEdit,
}) {

  const status = {
    Accepted: {
      badge:
        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",

      progress: 100,

      gradient:
        "from-green-500 to-emerald-600",

      emoji: "✅",
    },

    Submitted: {
      badge:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",

      progress: 70,

      gradient:
        "from-blue-500 to-indigo-600",

      emoji: "📤",
    },

    Pending: {
      badge:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",

      progress: 45,

      gradient:
        "from-yellow-500 to-orange-500",

      emoji: "⏳",
    },

    "In Progress": {
      badge:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",

      progress: 45,

      gradient:
        "from-yellow-500 to-orange-500",

      emoji: "⚡",
    },

    "Not Started": {
      badge:
        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",

      progress: 0,

      gradient:
        "from-slate-500 to-slate-700",

      emoji: "📋",
    },

    Waitlisted: {
      badge:
        "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",

      progress: 80,

      gradient:
        "from-purple-500 to-violet-600",

      emoji: "🟣",
    },

    Rejected: {
      badge:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",

      progress: 100,

      gradient:
        "from-red-500 to-pink-600",

      emoji: "❌",
    },
  };

  const current =
    status[app.status] ||
    status.Pending;

  /*
   * Prefer the real stored progress from ApplicationTracker.
   * If it doesn't exist, fall back to the dashboard status progress.
   */
  const progress =
    typeof app.progress === "number"
      ? Math.min(
          100,
          Math.max(0, app.progress)
        )
      : current.progress;

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 20,
      }}

      whileInView={{
        opacity: 1,
        y: 0,
      }}

      transition={{
        duration: 0.45,
        delay: index * 0.08,
      }}

      viewport={{
        once: true,
      }}

      whileHover={{
        y: -6,
      }}

      className="
        rounded-3xl
        border
        border-slate-200
        dark:border-slate-800
        bg-white
        dark:bg-slate-900
        p-7
        shadow-lg
        hover:shadow-2xl
        transition-all
      "
    >

      {/* =====================================================
          CARD HEADER
      ====================================================== */}

      <div className="flex items-start justify-between gap-4">

        <div className="flex gap-5 min-w-0">

          <div
            className={`
              h-16
              w-16
              shrink-0
              rounded-2xl
              bg-gradient-to-br
              ${current.gradient}
              flex
              items-center
              justify-center
              text-3xl
              shadow-lg
            `}
          >
            🏛
          </div>

          <div className="min-w-0">

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white truncate">
              {app.university || "Unknown University"}
            </h3>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              {app.country || "Country not specified"}
            </p>

          </div>

        </div>

        <span
          className={`
            shrink-0
            rounded-full
            px-4
            py-2
            text-sm
            font-bold
            ${current.badge}
          `}
        >
          {current.emoji}{" "}
          {app.status || "Pending"}
        </span>

      </div>


      {/* =====================================================
          DEADLINE
      ====================================================== */}

      {app.deadline && (
        <div
          className="
            mt-6
            rounded-2xl
            bg-slate-50
            dark:bg-slate-800/60
            border
            border-slate-200
            dark:border-slate-700
            px-5
            py-4
          "
        >

          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Application Deadline
          </p>

          <p className="mt-1 font-bold text-slate-900 dark:text-white">
            {formatDate(app.deadline)}
          </p>

        </div>
      )}


      {/* =====================================================
          PROGRESS
      ====================================================== */}

      <div className="mt-8">

        <div className="flex justify-between mb-2">

          <span className="text-sm text-slate-500 dark:text-slate-400">
            Application Progress
          </span>

          <span className="font-semibold text-slate-700 dark:text-slate-300">
            {progress}%
          </span>

        </div>

        <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">

          <motion.div
            initial={{
              width: 0,
            }}

            whileInView={{
              width: `${progress}%`,
            }}

            transition={{
              duration: 0.8,
              delay: index * 0.08,
            }}

            viewport={{
              once: true,
            }}

            className={`
              h-full
              rounded-full
              bg-gradient-to-r
              ${current.gradient}
            `}
          />

        </div>

      </div>


      {/* =====================================================
          QUICK REQUIREMENT STATUS
      ====================================================== */}

      <div className="grid grid-cols-4 gap-2 mt-6">

        <MiniRequirement
          label="Essay"
          complete={
            app.essay === "Complete"
          }
        />

        <MiniRequirement
          label="Resume"
          complete={
            app.resume === "Complete"
          }
        />

        <MiniRequirement
          label="LOR"
          complete={
            app.recommendation ===
            "Complete"
          }
        />

        <MiniRequirement
          label="SAT"
          complete={
            app.sat === "Submitted"
          }
        />

      </div>


      {/* =====================================================
          ACTIONS
      ====================================================== */}

      <div className="mt-8 flex gap-4">

        <button
          type="button"
          onClick={() => onView(app)}
          className="
            flex-1
            rounded-xl
            bg-blue-600
            py-3
            font-semibold
            text-white
            hover:bg-blue-700
            hover:-translate-y-0.5
            shadow-lg
            shadow-blue-600/20
            transition-all
          "
        >
          View
        </button>

        <button
          type="button"
          onClick={() => onEdit(app)}
          className="
            flex-1
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            py-3
            font-semibold
            text-slate-800
            dark:text-white
            hover:bg-slate-100
            dark:hover:bg-slate-800
            hover:-translate-y-0.5
            transition-all
          "
        >
          ✏️ Edit
        </button>

      </div>

    </motion.div>
  );
}


/* ============================================================
   MINI REQUIREMENT
============================================================ */

function MiniRequirement({
  label,
  complete,
}) {
  return (
    <div
      className={`
        rounded-xl
        border
        p-2
        text-center
        ${
          complete
            ? "border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20"
            : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50"
        }
      `}
    >

      <div className="text-xs">
        {complete ? "✅" : "○"}
      </div>

      <p
        className={`
          mt-1
          text-[10px]
          font-bold
          ${
            complete
              ? "text-green-600 dark:text-green-400"
              : "text-slate-400 dark:text-slate-500"
          }
        `}
      >
        {label}
      </p>

    </div>
  );
}


/* ============================================================
   VIEW MODAL
============================================================ */

function ApplicationViewModal({
  application,
  onClose,
  onEdit,
}) {
  return (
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

      className="
        fixed
        inset-0
        z-[100]
        bg-slate-950/70
        backdrop-blur-sm
        flex
        items-center
        justify-center
        p-4
      "
      onMouseDown={onClose}
    >

      <motion.div
        initial={{
          opacity: 0,
          scale: 0.95,
          y: 20,
        }}

        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}

        exit={{
          opacity: 0,
          scale: 0.95,
          y: 20,
        }}

        transition={{
          duration: 0.2,
        }}

        onMouseDown={(event) =>
          event.stopPropagation()
        }

        className="
          w-full
          max-w-3xl
          max-h-[90vh]
          overflow-y-auto
          rounded-3xl
          bg-white
          dark:bg-slate-900
          shadow-2xl
          border
          border-slate-200
          dark:border-slate-800
        "
      >

        {/* HEADER */}

        <div
          className="
            bg-gradient-to-r
            from-blue-600
            via-indigo-600
            to-violet-700
            p-7
            text-white
          "
        >

          <div className="flex items-start justify-between gap-5">

            <div className="flex items-center gap-4">

              <div
                className="
                  h-14
                  w-14
                  rounded-2xl
                  bg-white/15
                  border
                  border-white/20
                  flex
                  items-center
                  justify-center
                  text-3xl
                "
              >
                🏛
              </div>

              <div>

                <p className="text-blue-100 text-xs font-bold uppercase tracking-widest">
                  Application Workspace
                </p>

                <h2 className="mt-1 text-3xl font-black">
                  {application.university ||
                    "Unknown University"}
                </h2>

                <p className="mt-1 text-blue-100">
                  {application.country ||
                    "Country not specified"}
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={onClose}
              className="
                h-10
                w-10
                rounded-xl
                bg-white/10
                hover:bg-white/20
                transition
                text-xl
              "
            >
              ×
            </button>

          </div>

        </div>


        {/* CONTENT */}

        <div className="p-7">

          <div className="grid sm:grid-cols-2 gap-4">

            <DetailItem
              label="Status"
              value={
                application.status ||
                "Not Started"
              }
            />

            <DetailItem
              label="Priority"
              value={
                application.priority ||
                "Medium"
              }
            />

            <DetailItem
              label="Deadline"
              value={
                application.deadline
                  ? formatDate(
                      application.deadline
                    )
                  : "Not specified"
              }
            />

            <DetailItem
              label="Progress"
              value={`${Number(
                application.progress || 0
              )}%`}
            />

            <DetailItem
              label="Essay"
              value={
                application.essay ||
                "Not Started"
              }
            />

            <DetailItem
              label="Resume"
              value={
                application.resume ||
                "Not Started"
              }
            />

            <DetailItem
              label="Recommendation"
              value={
                application.recommendation ||
                "Not Started"
              }
            />

            <DetailItem
              label="SAT"
              value={
                application.sat ||
                "Not Submitted"
              }
            />

          </div>


          {/* NOTES */}

          {application.notes && (
            <div className="mt-6">

              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Notes
              </p>

              <div
                className="
                  mt-2
                  rounded-2xl
                  bg-slate-50
                  dark:bg-slate-800
                  border
                  border-slate-200
                  dark:border-slate-700
                  p-5
                "
              >

                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-7">
                  {application.notes}
                </p>

              </div>

            </div>
          )}


          {/* CHECKLIST */}

          {Array.isArray(
            application.checklist
          ) &&
            application.checklist.length >
              0 && (
              <div className="mt-6">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Checklist
                </p>

                <div className="mt-3 space-y-2">

                  {application.checklist.map(
                    (task) => (
                      <div
                        key={task.id}
                        className="
                          flex
                          items-center
                          gap-3
                          rounded-xl
                          border
                          border-slate-200
                          dark:border-slate-700
                          bg-slate-50
                          dark:bg-slate-800
                          px-4
                          py-3
                        "
                      >

                        <span>
                          {task.completed
                            ? "✅"
                            : "⬜"}
                        </span>

                        <span
                          className={`
                            text-sm
                            ${
                              task.completed
                                ? "text-slate-400 line-through"
                                : "text-slate-700 dark:text-slate-300"
                            }
                          `}
                        >
                          {task.title}
                        </span>

                      </div>
                    )
                  )}

                </div>

              </div>
            )}


          {/* ACTIONS */}

          <div className="mt-8 flex gap-3">

            <button
              type="button"
              onClick={onEdit}
              className="
                flex-1
                rounded-2xl
                bg-blue-600
                hover:bg-blue-700
                text-white
                py-4
                font-bold
                shadow-lg
                shadow-blue-600/20
                transition
              "
            >
              ✏️ Edit Application
            </button>

            <Link
              to="/application-tracker"
              onClick={onClose}
              className="
                flex-1
                rounded-2xl
                border
                border-slate-300
                dark:border-slate-700
                py-4
                font-bold
                text-center
                text-slate-800
                dark:text-white
                hover:bg-slate-100
                dark:hover:bg-slate-800
                transition
              "
            >
              Open Tracker →
            </Link>

          </div>

        </div>

      </motion.div>

    </motion.div>
  );
}


/* ============================================================
   DETAIL ITEM
============================================================ */

function DetailItem({
  label,
  value,
}) {
  return (
    <div
      className="
        rounded-2xl
        border
        border-slate-200
        dark:border-slate-700
        bg-slate-50
        dark:bg-slate-800/60
        p-4
      "
    >

      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 font-bold text-slate-900 dark:text-white">
        {value}
      </p>

    </div>
  );
}


/* ============================================================
   EDIT MODAL
============================================================ */

function ApplicationEditModal({
  application,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState({
    ...application,
  });

  const [saving, setSaving] = useState(false);

  function updateField(
    name,
    value
  ) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.university?.trim()) {
      alert("Please enter a university name.");
      return;
    }

    try {
      setSaving(true);

      await onSave({
        ...form,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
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

      className="
        fixed
        inset-0
        z-[100]
        bg-slate-950/70
        backdrop-blur-sm
        flex
        items-center
        justify-center
        p-4
      "
      onMouseDown={onClose}
    >

      <motion.div
        initial={{
          opacity: 0,
          scale: 0.95,
          y: 20,
        }}

        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}

        exit={{
          opacity: 0,
          scale: 0.95,
          y: 20,
        }}

        onMouseDown={(event) =>
          event.stopPropagation()
        }

        className="
          w-full
          max-w-3xl
          max-h-[90vh]
          overflow-y-auto
          rounded-3xl
          bg-white
          dark:bg-slate-900
          shadow-2xl
          border
          border-slate-200
          dark:border-slate-800
        "
      >

        {/* HEADER */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            p-6
            border-b
            border-slate-200
            dark:border-slate-800
          "
        >

          <div>

            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              Application Editor
            </p>

            <h2 className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              Edit Application
            </h2>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="
              h-10
              w-10
              rounded-xl
              bg-slate-100
              dark:bg-slate-800
              text-slate-600
              dark:text-slate-300
              hover:bg-slate-200
              dark:hover:bg-slate-700
              transition
              text-xl
            "
          >
            ×
          </button>

        </div>


        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6"
        >

          <div className="grid sm:grid-cols-2 gap-5">

            <FormField
              label="University"
              name="university"
              value={form.university}
              onChange={updateField}
              required
            />

            <FormField
              label="Country"
              name="country"
              value={form.country}
              onChange={updateField}
            />

            <FormField
              label="Application Deadline"
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={updateField}
            />

            <SelectField
              label="Status"
              name="status"
              value={
                form.status ||
                "Not Started"
              }
              onChange={updateField}
              options={[
                "Not Started",
                "In Progress",
                "Submitted",
                "Accepted",
                "Rejected",
              ]}
            />

            <SelectField
              label="Priority"
              name="priority"
              value={
                form.priority ||
                "Medium"
              }
              onChange={updateField}
              options={[
                "High",
                "Medium",
                "Low",
              ]}
            />

            <SelectField
              label="Essay"
              name="essay"
              value={
                form.essay ||
                "Not Started"
              }
              onChange={updateField}
              options={[
                "Not Started",
                "In Progress",
                "Complete",
              ]}
            />

            <SelectField
              label="Resume"
              name="resume"
              value={
                form.resume ||
                "Not Started"
              }
              onChange={updateField}
              options={[
                "Not Started",
                "Complete",
              ]}
            />

            <SelectField
              label="Recommendation / LOR"
              name="recommendation"
              value={
                form.recommendation ||
                "Not Started"
              }
              onChange={updateField}
              options={[
                "Not Started",
                "Pending",
                "Complete",
              ]}
            />

            <SelectField
              label="SAT"
              name="sat"
              value={
                form.sat ||
                "Not Submitted"
              }
              onChange={updateField}
              options={[
                "Not Submitted",
                "Submitted",
              ]}
            />

          </div>


          {/* NOTES */}

          <div>

            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
              Notes
            </label>

            <textarea
              value={form.notes || ""}
              onChange={(event) =>
                updateField(
                  "notes",
                  event.target.value
                )
              }
              rows={5}
              placeholder="Add notes about this application..."
              className="
                w-full
                rounded-2xl
                border
                border-slate-300
                dark:border-slate-700
                bg-white
                dark:bg-slate-800
                px-4
                py-3
                text-slate-900
                dark:text-white
                placeholder:text-slate-400
                outline-none
                focus:border-blue-500
                focus:ring-4
                focus:ring-blue-500/10
                resize-none
              "
            />

          </div>


          {/* BUTTONS */}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="
                flex-1
                rounded-2xl
                border
                border-slate-300
                dark:border-slate-700
                py-4
                font-bold
                text-slate-700
                dark:text-slate-300
                hover:bg-slate-100
                dark:hover:bg-slate-800
                transition
                disabled:opacity-50
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="
                flex-1
                rounded-2xl
                bg-gradient-to-r
                from-blue-600
                to-indigo-700
                py-4
                font-bold
                text-white
                shadow-lg
                shadow-blue-600/20
                hover:-translate-y-0.5
                transition-all
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            >
              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>

          </div>

        </form>

      </motion.div>

    </motion.div>
  );
}


/* ============================================================
   FORM FIELD
============================================================ */

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
}) {
  return (
    <div>

      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
        {label}
      </label>

      <input
        type={type}
        value={value || ""}
        required={required}
        onChange={(event) =>
          onChange(
            name,
            event.target.value
          )
        }
        className="
          w-full
          h-12
          rounded-xl
          border
          border-slate-300
          dark:border-slate-700
          bg-white
          dark:bg-slate-800
          px-4
          text-slate-900
          dark:text-white
          outline-none
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-500/10
        "
      />

    </div>
  );
}


/* ============================================================
   SELECT FIELD
============================================================ */

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
}) {
  return (
    <div>

      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
        {label}
      </label>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            name,
            event.target.value
          )
        }
        className="
          w-full
          h-12
          rounded-xl
          border
          border-slate-300
          dark:border-slate-700
          bg-white
          dark:bg-slate-800
          px-4
          text-slate-900
          dark:text-white
          outline-none
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-500/10
        "
      >

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}

      </select>

    </div>
  );
}


/* ============================================================
   DATE FORMATTER
============================================================ */

function formatDate(date) {
  if (!date) {
    return "Not specified";
  }

  try {
    const parsed =
      new Date(date);

    if (
      Number.isNaN(
        parsed.getTime()
      )
    ) {
      return "Invalid date";
    }

    return parsed.toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  } catch {
    return "Not specified";
  }
}