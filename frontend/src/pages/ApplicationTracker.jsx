import { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import Sidebar from "../components/sidebar/Sidebar";
import { getNotificationSettings } from "../services/notificationSettingsService";

import {
  addApplication,
  getApplications,
  updateApplication,
  deleteApplication,
} from "../services/applicationService";

// ============================================================
// NOTIFICATION SETTINGS
// ============================================================

async function isNotificationEnabled(uid, settingKey) {
  try {
    const settings = await getNotificationSettings(uid);
    return settings?.[settingKey] !== false;
  } catch (error) {
    console.error("Failed to read notification settings:", error);
    // Fail open so an unavailable settings document does not
    // silently disable important in-app notifications.
    return true;
  }
}

// ============================================================
// APPLICATION NOTIFICATIONS
// ============================================================

async function createApplicationNotification({
  uid,
  title,
  description,
  icon = "🎓",
  priority = "info",
}) {
  if (!uid) {
    console.warn("⚠️ No user ID supplied. Application notification was not created.");
    return;
  }

  try {
    await addDoc(
      collection(db, "users", uid, "notifications"),
      {
        title,
        description,
        category: "Application",
        icon,
        color: "bg-indigo-500",
        priority,
        link: "/application-tracker",
        read: false,
        createdAt: serverTimestamp(),
      }
    );

    console.log(`🔔 Application notification created for user ${uid}: ${title}`);
  } catch (error) {
    console.error("❌ Failed to create application notification:", error);
  }
}

async function notifyApplicationEvent({ uid, application, previousApplication, isNew }) {
  if (!uid || !application?.university) return;

  // In-app application updates are always useful, but deadline
  // notifications respect the user's deadline-reminder setting.

  const university = application.university;
  const currentStatus = application.status;
  const previousStatus = previousApplication?.status;

  if (isNew) {
    await createApplicationNotification({
      uid,
      title: "Application Added",
      description: `You added ${university} to your application tracker. Track its deadline, requirements, and progress from your application workspace.`,
      icon: "🎓",
      priority: "info",
    });
  } else if (previousStatus !== currentStatus) {
    const statusConfig = {
      Submitted: { icon: "📤", priority: "success", text: `Your ${university} application has been marked as submitted.` },
      Accepted: { icon: "🎉", priority: "success", text: `Congratulations! Your ${university} application has been marked as accepted.` },
      Rejected: { icon: "📩", priority: "warning", text: `Your ${university} application has been marked as rejected. Keep moving forward with your remaining applications.` },
      "In Progress": { icon: "⚡", priority: "info", text: `Your ${university} application is now marked as in progress. Keep completing the remaining requirements.` },
      "Not Started": { icon: "📋", priority: "info", text: `Your ${university} application has been moved back to Not Started.` },
    };

    const config = statusConfig[currentStatus] || {
      icon: "🔄",
      priority: "info",
      text: `The status of your ${university} application was updated to ${currentStatus}.`,
    };

    await createApplicationNotification({
      uid,
      title: `Application Status: ${currentStatus}`,
      description: config.text,
      icon: config.icon,
      priority: config.priority,
    });
  } else {
    await createApplicationNotification({
      uid,
      title: "Application Updated",
      description: `Your ${university} application tracker has been updated. Review the latest deadline, requirements, progress, and notes in your application workspace.`,
      icon: "🔄",
      priority: "info",
    });
  }

  const deadlineChanged = isNew || previousApplication?.deadline !== application.deadline;
  const days = daysUntil(application.deadline);

  if (
    deadlineChanged &&
    days !== null &&
    days >= 0 &&
    days <= 7 &&
    !["Accepted", "Rejected"].includes(currentStatus) &&
    (await isNotificationEnabled(uid, "deadlineReminders"))
  ) {
    await createApplicationNotification({
      uid,
      title: "Application Deadline Approaching",
      description: `${university} has an application deadline in ${days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"}`}. Make sure your remaining requirements are complete before the deadline.`,
      icon: "⏰",
      priority: days <= 3 ? "warning" : "info",
    });
  }
}

// ============================================================
// CONSTANTS
// ============================================================

const STATUSES = [
  "Not Started",
  "In Progress",
  "Submitted",
  "Accepted",
  "Rejected",
];

const PRIORITIES = ["High", "Medium", "Low"];

const ESSAY_STATUS = ["Not Started", "In Progress", "Complete"];

const RESUME_STATUS = ["Not Started", "Complete"];

const RECOMMENDATION_STATUS = [
  "Not Started",
  "Pending",
  "Complete",
];

const SAT_STATUS = ["Not Submitted", "Submitted"];

const EMPTY_APPLICATION = {
  university: "",
  country: "",
  deadline: "",
  status: "Not Started",
  priority: "Medium",

  essay: "Not Started",
  resume: "Not Started",
  recommendation: "Not Started",
  sat: "Not Submitted",

  notes: "",
  checklist: [],
  progress: 0,
};

// ============================================================
// NORMALIZATION
// ============================================================

function normalizeApplication(application = {}) {
  return {
    ...application,

    university: application.university || "",
    country: application.country || "",
    deadline: application.deadline || "",

    status: application.status || "Not Started",
    priority: application.priority || "Medium",

    essay: application.essay || "Not Started",
    resume: application.resume || "Not Started",
    recommendation:
      application.recommendation || "Not Started",
    sat: application.sat || "Not Submitted",

    notes: application.notes || "",

    checklist: Array.isArray(application.checklist)
      ? application.checklist.map((task) => ({
          id:
            task.id ||
            `${Date.now()}-${Math.random()
              .toString(36)
              .slice(2)}`,
          title: task.title || "",
          completed: Boolean(task.completed),
        }))
      : [],

    progress: Number(application.progress || 0),
  };
}

// ============================================================
// PROGRESS
// ============================================================

function calculateProgress(application) {
  let completed = 0;

  if (
    ["In Progress", "Submitted", "Accepted"].includes(
      application.status
    )
  ) {
    completed += 20;
  }

  if (application.essay === "Complete") {
    completed += 20;
  }

  if (application.resume === "Complete") {
    completed += 20;
  }

  if (application.recommendation === "Complete") {
    completed += 20;
  }

  if (application.sat === "Submitted") {
    completed += 20;
  }

  return Math.min(100, completed);
}

function calculateRequirementProgress(application) {
  const completed = [
    application.essay === "Complete",
    application.resume === "Complete",
    application.recommendation === "Complete",
    application.sat === "Submitted",
  ].filter(Boolean).length;

  return Math.round((completed / 4) * 100);
}

function calculateChecklistProgress(checklist = []) {
  if (!checklist.length) return 0;

  const completed = checklist.filter(
    (task) => task.completed
  ).length;

  return Math.round((completed / checklist.length) * 100);
}

// ============================================================
// DATE HELPERS
// ============================================================

function daysUntil(deadline) {
  if (!deadline) return null;

  const target = new Date(deadline);
  const today = new Date();

  if (Number.isNaN(target.getTime())) {
    return null;
  }

  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return Math.ceil(
    (target.getTime() - today.getTime()) / 86400000
  );
}

function deadlineInfo(deadline) {
  const days = daysUntil(deadline);

  if (days === null) {
    return {
      text: "No deadline",
      shortText: "No deadline",
      className:
        "text-slate-500 dark:text-slate-400",
      badge:
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      urgent: false,
      critical: false,
    };
  }

  if (days < 0) {
    return {
      text: "Deadline passed",
      shortText: "Passed",
      className:
        "text-red-600 dark:text-red-400",
      badge:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      urgent: true,
      critical: true,
    };
  }

  if (days === 0) {
    return {
      text: "Due today",
      shortText: "Today",
      className:
        "text-red-600 dark:text-red-400",
      badge:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      urgent: true,
      critical: true,
    };
  }

  if (days === 1) {
    return {
      text: "1 day left",
      shortText: "1 day",
      className:
        "text-red-600 dark:text-red-400",
      badge:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      urgent: true,
      critical: true,
    };
  }

  if (days <= 3) {
    return {
      text: `${days} days left`,
      shortText: `${days} days`,
      className:
        "text-red-600 dark:text-red-400",
      badge:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
      urgent: true,
      critical: true,
    };
  }

  if (days <= 7) {
    return {
      text: `${days} days left`,
      shortText: `${days} days`,
      className:
        "text-orange-600 dark:text-orange-400",
      badge:
        "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
      urgent: true,
      critical: false,
    };
  }

  if (days <= 30) {
    return {
      text: `${days} days left`,
      shortText: `${days} days`,
      className:
        "text-yellow-600 dark:text-yellow-400",
      badge:
        "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
      urgent: false,
      critical: false,
    };
  }

  return {
    text: `${days} days left`,
    shortText: `${days} days`,
    className:
      "text-green-600 dark:text-green-400",
    badge:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    urgent: false,
    critical: false,
  };
}

function formatDeadline(deadline) {
  if (!deadline) return "Not specified";

  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ============================================================
// STYLE HELPERS
// ============================================================

function statusClass(status) {
  const classes = {
    Accepted:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",

    Submitted:
      "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",

    "In Progress":
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",

    Rejected:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",

    "Not Started":
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    classes[status] ||
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
  );
}

function priorityClass(priority) {
  const classes = {
    High:
      "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",

    Medium:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",

    Low:
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  };

  return (
    classes[priority] ||
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function ApplicationTracker() {
  const [applications, setApplications] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [form, setForm] = useState({
    ...EMPTY_APPLICATION,
  });

  const [editingId, setEditingId] = useState(null);
  const [selectedApplication, setSelectedApplication] =
    useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState("All");
  const [priorityFilter, setPriorityFilter] =
    useState("All");

  const [sortBy, setSortBy] = useState("deadline");

  const [showForm, setShowForm] = useState(false);

  // ----------------------------------------------------------
  // LOAD
  // ----------------------------------------------------------

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setLoading(true);

      if (!auth.currentUser) {
        setApplications([]);
        return;
      }

      const data = await getApplications(
        auth.currentUser.uid
      );

      const normalized = Array.isArray(data)
        ? data.map(normalizeApplication)
        : [];

      setApplications(normalized);
    } catch (error) {
      console.error(
        "Failed to load applications:",
        error
      );
    } finally {
      setLoading(false);
    }
  }

  // ----------------------------------------------------------
  // FORM
  // ----------------------------------------------------------

  function updateFormField(name, value) {
    setForm((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      };

      updated.progress = calculateProgress(updated);

      return updated;
    });
  }

  function handleInputChange(event) {
    updateFormField(
      event.target.name,
      event.target.value
    );
  }

  function openCreate() {
    setEditingId(null);

    setForm({
      ...EMPTY_APPLICATION,
      checklist: [],
    });

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function openEdit(application) {
    setEditingId(application.id);

    setForm(
      normalizeApplication(application)
    );

    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function closeForm() {
    if (saving) return;

    setShowForm(false);
    setEditingId(null);

    setForm({
      ...EMPTY_APPLICATION,
      checklist: [],
    });
  }

  // ----------------------------------------------------------
  // CHECKLIST
  // ----------------------------------------------------------

  function addChecklistTask() {
    setForm((previous) => ({
      ...previous,
      checklist: [
        ...previous.checklist,
        {
          id: `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}`,
          title: "",
          completed: false,
        },
      ],
    }));
  }

  function updateChecklistTask(id, title) {
    setForm((previous) => ({
      ...previous,
      checklist: previous.checklist.map(
        (task) =>
          task.id === id
            ? {
                ...task,
                title,
              }
            : task
      ),
    }));
  }

  function toggleChecklistTask(id) {
    setForm((previous) => ({
      ...previous,
      checklist: previous.checklist.map(
        (task) =>
          task.id === id
            ? {
                ...task,
                completed: !task.completed,
              }
            : task
      ),
    }));
  }

  function removeChecklistTask(id) {
    setForm((previous) => ({
      ...previous,
      checklist: previous.checklist.filter(
        (task) => task.id !== id
      ),
    }));
  }

  // ----------------------------------------------------------
  // SAVE
  // ----------------------------------------------------------

  async function handleSave(event) {
    event.preventDefault();

    if (!auth.currentUser) {
      window.alert("Please login first.");
      return;
    }

    if (!form.university.trim()) {
      window.alert("Please enter a university.");
      return;
    }

    try {
      setSaving(true);

      const cleanedChecklist =
        form.checklist
          .filter(
            (task) => task.title.trim()
          )
          .map((task) => ({
            ...task,
            title: task.title.trim(),
          }));

      const application = normalizeApplication({
        ...form,

        university:
          form.university.trim(),

        country:
          form.country.trim(),

        notes:
          form.notes.trim(),

        checklist:
          cleanedChecklist,

        progress:
          calculateProgress(form),
      });

      let savedApplication;
      const previousApplication = editingId
        ? applications.find((item) => item.id === editingId)
        : null;

      if (editingId) {
        await updateApplication(
          auth.currentUser.uid,
          editingId,
          application
        );

        savedApplication = {
          ...application,
          id: editingId,
        };

        setApplications((previous) =>
          previous.map((item) =>
            item.id === editingId
              ? normalizeApplication(
                  savedApplication
                )
              : item
          )
        );
      } else {
        const created = await addApplication(
          auth.currentUser.uid,
          application
        );

        /*
         * Some service implementations return the created
         * document. Others don't. We therefore reload after
         * creation to guarantee the UI has the Firestore ID.
         */
        if (created?.id) {
          savedApplication = {
            ...application,
            id: created.id,
          };

          setApplications((previous) => [
            ...previous,
            normalizeApplication(
              savedApplication
            ),
          ]);
        } else {
          await loadApplications();
        }
      }

      await notifyApplicationEvent({
        uid: auth.currentUser.uid,
        application: savedApplication || application,
        previousApplication,
        isNew: !editingId,
      });

      setShowForm(false);
      setEditingId(null);

      setForm({
        ...EMPTY_APPLICATION,
        checklist: [],
      });
    } catch (error) {
      console.error(
        "Failed to save application:",
        error
      );

      window.alert(
        "Failed to save application. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // ----------------------------------------------------------
  // DELETE
  // ----------------------------------------------------------

  async function handleDelete(id) {
    if (!auth.currentUser || !id) return;

    const application =
      applications.find(
        (item) => item.id === id
      );

    const confirmed = window.confirm(
      `Delete ${
        application?.university ||
        "this application"
      }?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(id);

      await deleteApplication(
        auth.currentUser.uid,
        id
      );

      setApplications((previous) =>
        previous.filter(
          (item) => item.id !== id
        )
      );

      if (
        selectedApplication?.id === id
      ) {
        setSelectedApplication(null);
      }
    } catch (error) {
      console.error(
        "Failed to delete application:",
        error
      );

      window.alert(
        "Failed to delete application. Please try again."
      );
    } finally {
      setDeleting(null);
    }
  }

  // ----------------------------------------------------------
  // STATISTICS
  // ----------------------------------------------------------

  const stats = useMemo(() => {
    const total = applications.length;

    const submitted =
      applications.filter(
        (a) =>
          a.status === "Submitted" ||
          a.status === "Accepted"
      ).length;

    const accepted =
      applications.filter(
        (a) => a.status === "Accepted"
      ).length;

    const rejected =
      applications.filter(
        (a) => a.status === "Rejected"
      ).length;

    const inProgress =
      applications.filter(
        (a) => a.status === "In Progress"
      ).length;

    const notStarted =
      applications.filter(
        (a) => a.status === "Not Started"
      ).length;

    const urgent =
      applications.filter((a) => {
        if (
          a.status === "Accepted" ||
          a.status === "Rejected"
        ) {
          return false;
        }

        return deadlineInfo(
          a.deadline
        ).urgent;
      }).length;

    const averageProgress = total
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

    const completion =
      total > 0
        ? Math.round(
            (submitted / total) * 100
          )
        : 0;

    const acceptanceRate =
      submitted > 0
        ? Math.round(
            (accepted / submitted) * 100
          )
        : 0;

    return {
      total,
      submitted,
      accepted,
      rejected,
      inProgress,
      notStarted,
      urgent,
      averageProgress,
      completion,
      acceptanceRate,
    };
  }, [applications]);

  // ----------------------------------------------------------
  // FILTERING + SORTING
  // ----------------------------------------------------------

  const filteredApplications = useMemo(() => {
    let results = [...applications];

    const query =
      search.trim().toLowerCase();

    if (query) {
      results = results.filter(
        (application) =>
          application.university
            .toLowerCase()
            .includes(query) ||
          application.country
            .toLowerCase()
            .includes(query) ||
          application.notes
            .toLowerCase()
            .includes(query)
      );
    }

    if (statusFilter !== "All") {
      results = results.filter(
        (application) =>
          application.status ===
          statusFilter
      );
    }

    if (priorityFilter !== "All") {
      results = results.filter(
        (application) =>
          application.priority ===
          priorityFilter
      );
    }

    const priorityWeight = {
      High: 0,
      Medium: 1,
      Low: 2,
    };

    results.sort((a, b) => {
      if (sortBy === "name") {
        return a.university.localeCompare(
          b.university
        );
      }

      if (sortBy === "progress") {
        return (
          Number(b.progress || 0) -
          Number(a.progress || 0)
        );
      }

      if (sortBy === "priority") {
        return (
          priorityWeight[
            a.priority
          ] -
          priorityWeight[
            b.priority
          ]
        );
      }

      if (sortBy === "status") {
        return a.status.localeCompare(
          b.status
        );
      }

      return (
        (daysUntil(a.deadline) ??
          999999) -
        (daysUntil(b.deadline) ??
          999999)
      );
    });

    return results;
  }, [
    applications,
    search,
    statusFilter,
    priorityFilter,
    sortBy,
  ]);

  // ----------------------------------------------------------
  // NEXT ACTION
  // ----------------------------------------------------------

  const nextAction = useMemo(() => {
    if (!applications.length) {
      return {
        icon: "🎓",
        label: "START YOUR JOURNEY",
        title:
          "Add your first university",
        description:
          "Build your application portfolio by adding a university and tracking its deadlines, requirements, and progress.",
      };
    }

    const activeApplications =
      applications.filter(
        (application) =>
          application.status !==
            "Accepted" &&
          application.status !==
            "Rejected"
      );

    if (!activeApplications.length) {
      return {
        icon: "🏆",
        label: "PORTFOLIO COMPLETE",
        title:
          "All tracked applications are resolved",
        description:
          "Your current application portfolio has reached a final outcome.",
      };
    }

    const urgent =
      activeApplications
        .filter(
          (application) =>
            deadlineInfo(
              application.deadline
            ).urgent
        )
        .sort(
          (a, b) =>
            (daysUntil(a.deadline) ??
              999999) -
            (daysUntil(b.deadline) ??
              999999)
        )[0];

    if (urgent) {
      return {
        icon: "⏰",
        label: "DEADLINE PRIORITY",
        title: `Focus on ${urgent.university}`,
        description:
          `${deadlineInfo(
            urgent.deadline
          ).text}. Complete the remaining requirements before moving to lower-priority work.`,
      };
    }

    const highPriority =
      activeApplications
        .filter(
          (application) =>
            application.priority ===
            "High"
        )
        .sort(
          (a, b) =>
            Number(a.progress || 0) -
            Number(b.progress || 0)
        )[0];

    if (highPriority) {
      return {
        icon: "🔥",
        label: "HIGH PRIORITY",
        title:
          `Advance ${highPriority.university}`,
        description:
          "This application is marked high priority. Complete its next unfinished requirement.",
      };
    }

    const lowestProgress =
      [...activeApplications].sort(
        (a, b) =>
          Number(a.progress || 0) -
          Number(b.progress || 0)
      )[0];

    return {
      icon: "🚀",
      label: "NEXT BEST ACTION",
      title:
        `Continue ${lowestProgress.university}`,
      description:
        "Move this application forward by completing its next unfinished requirement.",
    };
  }, [applications]);

  // ----------------------------------------------------------
  // UPCOMING DEADLINES
  // ----------------------------------------------------------

  const upcomingDeadlines = useMemo(() => {
    return [...applications]
      .filter((application) => {
        const days =
          daysUntil(application.deadline);

        return (
          days !== null &&
          days >= 0 &&
          application.status !==
            "Accepted" &&
          application.status !==
            "Rejected"
        );
      })
      .sort(
        (a, b) =>
          daysUntil(a.deadline) -
          daysUntil(b.deadline)
      )
      .slice(0, 5);
  }, [applications]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
        <Sidebar />

        <div className="flex-1 ml-72 flex items-center justify-center px-6">
          <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center text-3xl shadow-xl animate-pulse">
            🎓
          </div>

          <h2 className="mt-6 text-xl font-black text-slate-900 dark:text-white">
            Loading Application Command Center
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Preparing your application workspace...
          </p>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // MAIN UI
  // ==========================================================

  return (
    <div className="flex min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">
      <Sidebar />

      <div className="flex-1 ml-72 px-4 py-7 md:px-8 transition-colors">
      <style>{`
        .at-input,
        .at-select {
          width: 100%;
          border: 1px solid rgb(203 213 225);
          border-radius: 0.75rem;
          padding: 0.8rem 0.95rem;
          background: white;
          color: rgb(15 23 42);
          outline: none;
          transition: all 0.2s ease;
        }

        .at-input:focus,
        .at-select:focus {
          border-color: rgb(59 130 246);
          box-shadow: 0 0 0 3px rgb(59 130 246 / 0.12);
        }

        .at-textarea {
          width: 100%;
          border: 1px solid rgb(203 213 225);
          border-radius: 0.75rem;
          padding: 0.9rem 1rem;
          background: white;
          color: rgb(15 23 42);
          outline: none;
          resize: vertical;
          transition: all 0.2s ease;
        }

        .at-textarea:focus {
          border-color: rgb(59 130 246);
          box-shadow: 0 0 0 3px rgb(59 130 246 / 0.12);
        }

        .at-label {
          display: block;
          margin-bottom: 0.45rem;
          font-size: 0.78rem;
          font-weight: 800;
          letter-spacing: 0.02em;
          color: rgb(51 65 85);
        }

        .at-primary {
          border-radius: 0.75rem;
          background: rgb(37 99 235);
          color: white;
          font-weight: 800;
          padding: 0.7rem 1rem;
          transition: all 0.2s ease;
        }

        .at-primary:hover {
          background: rgb(29 78 216);
          transform: translateY(-1px);
        }

        .at-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .at-secondary {
          border: 1px solid rgb(203 213 225);
          border-radius: 0.75rem;
          background: white;
          color: rgb(51 65 85);
          font-weight: 800;
          padding: 0.7rem 1rem;
          transition: all 0.2s ease;
        }

        .at-secondary:hover {
          background: rgb(248 250 252);
        }

        .at-danger {
          border: 1px solid rgb(254 202 202);
          border-radius: 0.75rem;
          background: white;
          color: rgb(220 38 38);
          font-weight: 800;
          padding: 0.7rem 1rem;
          transition: all 0.2s ease;
        }

        .at-danger:hover {
          background: rgb(254 242 242);
        }

        .at-soft {
          border-radius: 0.75rem;
          background: rgb(239 246 255);
          color: rgb(29 78 216);
          font-weight: 800;
          padding: 0.7rem 1rem;
          transition: all 0.2s ease;
        }

        .at-soft:hover {
          background: rgb(219 234 254);
        }

        .dark .at-input,
        .dark .at-select,
        .dark .at-textarea {
          background: rgb(30 41 59);
          border-color: rgb(71 85 105);
          color: white;
        }

        .dark .at-label {
          color: rgb(203 213 225);
        }

        .dark .at-secondary {
          background: rgb(15 23 42);
          border-color: rgb(71 85 105);
          color: rgb(203 213 225);
        }

        .dark .at-secondary:hover {
          background: rgb(30 41 59);
        }

        .dark .at-danger {
          background: rgb(15 23 42);
          border-color: rgb(127 29 29);
          color: rgb(248 113 113);
        }

        .dark .at-danger:hover {
          background: rgb(69 10 10);
        }

        .dark .at-soft {
          background: rgb(23 37 84);
          color: rgb(147 197 253);
        }

        .dark .at-soft:hover {
          background: rgb(30 58 138);
        }
      `}</style>

      <div className="max-w-7xl mx-auto">

        {/* ==================================================
            HERO
        ================================================== */}

        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white shadow-2xl mb-7">
          <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 w-80 h-80 rounded-full bg-purple-400/20 blur-3xl" />

          <div className="relative p-7 md:p-10">
            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-8">

              <div className="max-w-3xl">

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-blue-100 text-xs font-black tracking-wider uppercase">
                  <span className="w-2 h-2 rounded-full bg-green-300 animate-pulse" />
                  Application Command Center
                </div>

                <h1 className="mt-5 text-4xl md:text-5xl font-black tracking-tight">
                  Your Applications
                </h1>

                <p className="mt-4 text-blue-100 text-base md:text-lg leading-7 max-w-2xl">
                  One intelligent workspace for your university applications,
                  deadlines, requirements, priorities, and progress.
                </p>

                <div className="flex flex-wrap gap-3 mt-7">
                  <HeroMiniStat
                    label="Applications"
                    value={stats.total}
                  />

                  <HeroMiniStat
                    label="Submitted"
                    value={stats.submitted}
                  />

                  <HeroMiniStat
                    label="Accepted"
                    value={stats.accepted}
                  />

                  <HeroMiniStat
                    label="Avg. Progress"
                    value={`${stats.averageProgress}%`}
                  />
                </div>

              </div>

              <div className="shrink-0">
                <button
                  onClick={openCreate}
                  className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white text-blue-700 font-black shadow-xl hover:-translate-y-1 transition"
                >
                  + Add Application
                </button>

                <div className="mt-4 rounded-2xl bg-white/10 border border-white/10 p-4 min-w-[250px]">
                  <div className="flex justify-between text-xs uppercase tracking-wider text-blue-100 font-bold">
                    <span>Portfolio progress</span>
                    <span>
                      {stats.averageProgress}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-700"
                      style={{
                        width: `${stats.averageProgress}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ==================================================
            NEXT ACTION
        ================================================== */}

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg p-5 md:p-6 mb-7">
          <div className="flex flex-col md:flex-row md:items-center gap-5">

            <div className="w-14 h-14 shrink-0 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-3xl">
              {nextAction.icon}
            </div>

            <div className="flex-1">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                {nextAction.label}
              </p>

              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {nextAction.title}
              </h2>

              <p className="text-slate-500 dark:text-slate-400 mt-1">
                {nextAction.description}
              </p>
            </div>

          </div>
        </section>

        {/* ==================================================
            KPI GRID
        ================================================== */}

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-7">

          <DashboardStat
            title="Applications"
            value={stats.total}
            icon="🎓"
          />

          <DashboardStat
            title="In Progress"
            value={stats.inProgress}
            icon="⚡"
            valueClass="text-yellow-600 dark:text-yellow-400"
          />

          <DashboardStat
            title="Submitted"
            value={stats.submitted}
            icon="📤"
            valueClass="text-blue-600 dark:text-blue-400"
          />

          <DashboardStat
            title="Accepted"
            value={stats.accepted}
            icon="🏆"
            valueClass="text-green-600 dark:text-green-400"
          />

          <DashboardStat
            title="Deadline Alerts"
            value={stats.urgent}
            icon="⏰"
            valueClass="text-red-600 dark:text-red-400"
          />

          <DashboardStat
            title="Avg. Progress"
            value={`${stats.averageProgress}%`}
            icon="📈"
            valueClass="text-indigo-600 dark:text-indigo-400"
          />

        </div>

        {/* ==================================================
            ANALYTICS + UPCOMING DEADLINES
        ================================================== */}

        <div className="grid xl:grid-cols-3 gap-7 mb-7">

          <section className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg p-6">

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                  Portfolio Intelligence
                </p>

                <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  Application Overview
                </h2>
              </div>

              <span className="px-3 py-1.5 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                LIVE
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-6">

              <OverviewMetric
                label="Completion"
                value={`${stats.completion}%`}
                description="Applications submitted"
              />

              <OverviewMetric
                label="Acceptance Rate"
                value={`${stats.acceptanceRate}%`}
                description="Among submitted"
              />

              <OverviewMetric
                label="Needs Attention"
                value={stats.urgent}
                description="Active deadline alerts"
              />

            </div>

            <div className="mt-7">

              <div className="flex justify-between text-sm mb-2">
                <span className="font-bold text-slate-600 dark:text-slate-400">
                  Overall application progress
                </span>

                <span className="font-black text-blue-600 dark:text-blue-400">
                  {stats.averageProgress}%
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 transition-all duration-700"
                  style={{
                    width: `${stats.averageProgress}%`,
                  }}
                />
              </div>

            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">

              <StatusSummary
                label="Not Started"
                value={stats.notStarted}
                color="slate"
              />

              <StatusSummary
                label="In Progress"
                value={stats.inProgress}
                color="yellow"
              />

              <StatusSummary
                label="Submitted"
                value={stats.submitted}
                color="blue"
              />

              <StatusSummary
                label="Accepted"
                value={stats.accepted}
                color="green"
              />

            </div>

          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg p-6">

            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-red-600 dark:text-red-400">
                Deadline Radar
              </p>

              <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                Upcoming
              </h2>
            </div>

            <div className="mt-5 space-y-3">

              {upcomingDeadlines.length ? (
                upcomingDeadlines.map(
                  (application) => {
                    const info =
                      deadlineInfo(
                        application.deadline
                      );

                    return (
                      <button
                        key={application.id}
                        onClick={() =>
                          setSelectedApplication(
                            application
                          )
                        }
                        className="w-full text-left p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <div className="flex justify-between gap-3">

                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {application.university}
                            </p>

                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {formatDeadline(
                                application.deadline
                              )}
                            </p>
                          </div>

                          <span
                            className={`shrink-0 text-xs font-black px-2.5 py-1 rounded-full ${info.badge}`}
                          >
                            {info.shortText}
                          </span>

                        </div>
                      </button>
                    );
                  }
                )
              ) : (
                <div className="py-8 text-center">
                  <div className="text-4xl">
                    🎉
                  </div>

                  <p className="mt-3 font-bold text-slate-900 dark:text-white">
                    No upcoming deadlines
                  </p>

                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Your deadline radar is clear.
                  </p>
                </div>
              )}

            </div>

          </section>

        </div>

        {/* ==================================================
            FORM
        ================================================== */}

        {showForm && (
          <ApplicationEditor
            form={form}
            editing={Boolean(editingId)}
            saving={saving}
            onChange={handleInputChange}
            onSave={handleSave}
            onClose={closeForm}
            addTask={addChecklistTask}
            updateTask={updateChecklistTask}
            toggleTask={toggleChecklistTask}
            removeTask={removeChecklistTask}
          />
        )}

        {/* ==================================================
            ADD CTA
        ================================================== */}

        {!showForm && (
          <button
            onClick={openCreate}
            className="w-full mb-7 py-5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-black hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            + Add another university
          </button>
        )}

        {/* ==================================================
            FILTER BAR
        ================================================== */}

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg p-5 md:p-6 mb-7">

          <div className="flex flex-col xl:flex-row gap-3">

            <div className="relative flex-1">

              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                🔎
              </span>

              <input
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                placeholder="Search universities, countries, or notes..."
                className="at-input pl-11"
              />

            </div>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
              className="at-select xl:w-48"
            >
              <option value="All">
                All Statuses
              </option>

              {STATUSES.map(
                (status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status}
                  </option>
                )
              )}
            </select>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(
                  event.target.value
                )
              }
              className="at-select xl:w-44"
            >
              <option value="All">
                All Priorities
              </option>

              {PRIORITIES.map(
                (priority) => (
                  <option
                    key={priority}
                    value={priority}
                  >
                    {priority}
                  </option>
                )
              )}
            </select>

            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(
                  event.target.value
                )
              }
              className="at-select xl:w-48"
            >
              <option value="deadline">
                Sort: Deadline
              </option>

              <option value="progress">
                Sort: Progress
              </option>

              <option value="priority">
                Sort: Priority
              </option>

              <option value="status">
                Sort: Status
              </option>

              <option value="name">
                Sort: University
              </option>
            </select>

          </div>

          <div className="flex flex-wrap gap-2 mt-4">

            <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-600 dark:text-slate-300">
              {filteredApplications.length} visible
            </span>

            {search && (
              <button
                onClick={() =>
                  setSearch("")
                }
                className="px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-black"
              >
                Clear search ×
              </button>
            )}

            {stats.urgent > 0 && (
              <span className="px-3 py-1.5 rounded-full bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300 text-xs font-black">
                {stats.urgent} deadline alerts
              </span>
            )}

          </div>

        </section>

        {/* ==================================================
            APPLICATION LIST HEADER
        ================================================== */}

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-5">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
              Application Portfolio
            </p>

            <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
              Your Applications
            </h2>

            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Every university, requirement, deadline, and next step in one place.
            </p>
          </div>

          <span className="self-start md:self-auto px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-black">
            {filteredApplications.length}{" "}
            {filteredApplications.length === 1
              ? "Application"
              : "Applications"}
          </span>

        </div>

        {/* ==================================================
            APPLICATION CARDS
        ================================================== */}

        {!filteredApplications.length ? (
          <EmptyState
            hasApplications={
              applications.length > 0
            }
            onAdd={openCreate}
          />
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">

            {filteredApplications.map(
              (application) => (
                <ApplicationCard
                  key={application.id}
                  application={
                    application
                  }
                  deleting={
                    deleting ===
                    application.id
                  }
                  onView={() =>
                    setSelectedApplication(
                      application
                    )
                  }
                  onEdit={() =>
                    openEdit(
                      application
                    )
                  }
                  onDelete={() =>
                    handleDelete(
                      application.id
                    )
                  }
                />
              )
            )}

          </div>
        )}

      </div>

      </div>

      {/* ====================================================
          DETAILS MODAL
      ==================================================== */}

      {selectedApplication && (
        <ApplicationDetails
          application={
            selectedApplication
          }
          onClose={() =>
            setSelectedApplication(
              null
            )
          }
          onEdit={() => {
            setSelectedApplication(
              null
            );

            openEdit(
              selectedApplication
            );
          }}
          onDelete={() => {
            const id =
              selectedApplication.id;

            setSelectedApplication(
              null
            );

            handleDelete(id);
          }}
        />
      )}
    </div>
  );
}

// ============================================================
// HERO STAT
// ============================================================

function HeroMiniStat({
  label,
  value,
}) {
  return (
    <div className="px-4 py-3 rounded-xl bg-white/10 border border-white/10">
      <p className="text-[10px] uppercase tracking-wider text-blue-100 font-bold">
        {label}
      </p>

      <p className="text-xl font-black mt-0.5">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// DASHBOARD STAT
// ============================================================

function DashboardStat({
  title,
  value,
  icon,
  valueClass = "text-slate-900 dark:text-white",
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-md p-5 hover:-translate-y-0.5 hover:shadow-xl transition">

      <div className="flex justify-between items-center gap-2">
        <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
          {title}
        </p>

        <span className="text-lg">
          {icon}
        </span>
      </div>

      <p
        className={`text-3xl font-black mt-2 ${valueClass}`}
      >
        {value}
      </p>

    </div>
  );
}

// ============================================================
// OVERVIEW METRIC
// ============================================================

function OverviewMetric({
  label,
  value,
  description,
}) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
      <p className="text-xs font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
        {value}
      </p>

      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
        {description}
      </p>
    </div>
  );
}

// ============================================================
// STATUS SUMMARY
// ============================================================

function StatusSummary({
  label,
  value,
  color,
}) {
  const classes = {
    slate:
      "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300",

    yellow:
      "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400",

    blue:
      "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400",

    green:
      "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400",
  };

  return (
    <div
      className={`rounded-xl p-4 ${classes[color]}`}
    >
      <p className="text-xs font-bold opacity-80">
        {label}
      </p>

      <p className="text-xl font-black mt-1">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// APPLICATION EDITOR
// ============================================================

function ApplicationEditor({
  form,
  editing,
  saving,
  onChange,
  onSave,
  onClose,
  addTask,
  updateTask,
  toggleTask,
  removeTask,
}) {
  const progress =
    calculateProgress(form);

  const requirementProgress =
    calculateRequirementProgress(
      form
    );

  const checklistProgress =
    calculateChecklistProgress(
      form.checklist
    );

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 md:p-8 mb-7">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mb-8">

        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
            {editing
              ? "Application Workspace"
              : "New Application"}
          </p>

          <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1">
            {editing
              ? "Edit Application"
              : "Add University"}
          </h2>

          <p className="text-slate-500 dark:text-slate-400 mt-2">
            Track the details that matter from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="at-secondary"
        >
          Close
        </button>

      </div>

      <form onSubmit={onSave}>

        {/* BASIC DETAILS */}

        <div>
          <SectionTitle
            number="01"
            title="Application Details"
            description="The core information for this university."
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">

            <FieldInput
              label="University *"
              name="university"
              value={form.university}
              onChange={onChange}
              placeholder="e.g. Harvard University"
              required
            />

            <FieldInput
              label="Country"
              name="country"
              value={form.country}
              onChange={onChange}
              placeholder="e.g. USA"
            />

            <FieldInput
              label="Application Deadline"
              name="deadline"
              type="date"
              value={form.deadline}
              onChange={onChange}
            />

            <FieldSelect
              label="Application Status"
              name="status"
              value={form.status}
              onChange={onChange}
              options={STATUSES}
            />

            <FieldSelect
              label="Priority"
              name="priority"
              value={form.priority}
              onChange={onChange}
              options={PRIORITIES}
            />

          </div>
        </div>

        {/* PROGRESS */}

        <div className="mt-9 p-5 md:p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-900">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>
              <p className="text-xs font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Application Health
              </p>

              <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {progress}% Complete
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Core requirement progress
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Requirements
              </p>

              <p className="text-xl font-black text-blue-600 dark:text-blue-400">
                {requirementProgress}%
              </p>
            </div>

          </div>

          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

        </div>

        {/* REQUIREMENTS */}

        <div className="mt-9">

          <SectionTitle
            number="02"
            title="Application Requirements"
            description="Track the major pieces of your application."
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">

            <RequirementEditor
              title="Essay"
              icon="📝"
              value={form.essay}
              onChange={(value) =>
                onChange({
                  target: {
                    name: "essay",
                    value,
                  },
                })
              }
              options={
                ESSAY_STATUS
              }
            />

            <RequirementEditor
              title="Resume"
              icon="📄"
              value={form.resume}
              onChange={(value) =>
                onChange({
                  target: {
                    name: "resume",
                    value,
                  },
                })
              }
              options={
                RESUME_STATUS
              }
            />

            <RequirementEditor
              title="Recommendation"
              icon="✉️"
              value={
                form.recommendation
              }
              onChange={(value) =>
                onChange({
                  target: {
                    name: "recommendation",
                    value,
                  },
                })
              }
              options={
                RECOMMENDATION_STATUS
              }
            />

            <RequirementEditor
              title="SAT"
              icon="🎯"
              value={form.sat}
              onChange={(value) =>
                onChange({
                  target: {
                    name: "sat",
                    value,
                  },
                })
              }
              options={
                SAT_STATUS
              }
            />

          </div>

        </div>

        {/* NOTES */}

        <div className="mt-9">

          <SectionTitle
            number="03"
            title="Application Notes"
            description="Keep important context attached to the university."
          />

          <textarea
            name="notes"
            value={form.notes}
            onChange={onChange}
            rows={6}
            placeholder="Financial-aid notes, interview notes, special requirements, research interests, application strategy..."
            className="at-textarea mt-5"
          />

        </div>

        {/* CHECKLIST */}

        <div className="mt-9">

          <SectionTitle
            number="04"
            title="Custom Checklist"
            description="Add university-specific tasks beyond the core requirements."
          />

          <div className="mt-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">

            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

              <div>
                <p className="font-black text-slate-900 dark:text-white">
                  University Tasks
                </p>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Checklist completion:{" "}
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {checklistProgress}%
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={addTask}
                className="at-primary"
              >
                + Add Task
              </button>

            </div>

            <div className="space-y-3 mt-5">

              {form.checklist.map(
                (task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2"
                  >

                    <button
                      type="button"
                      onClick={() =>
                        toggleTask(
                          task.id
                        )
                      }
                      className={`w-7 h-7 rounded-lg border-2 shrink-0 flex items-center justify-center font-black ${
                        task.completed
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {task.completed
                        ? "✓"
                        : ""}
                    </button>

                    <input
                      value={
                        task.title
                      }
                      onChange={(event) =>
                        updateTask(
                          task.id,
                          event.target
                            .value
                        )
                      }
                      placeholder="e.g. Submit financial aid form"
                      className={`at-input ${
                        task.completed
                          ? "line-through opacity-60"
                          : ""
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeTask(
                          task.id
                        )
                      }
                      className="w-10 h-10 shrink-0 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      ✕
                    </button>

                  </div>
                )
              )}

              {!form.checklist
                .length && (
                <div className="py-7 text-center">
                  <div className="text-3xl">
                    ☑️
                  </div>

                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 mt-2">
                    No custom tasks yet.
                  </p>
                </div>
              )}

            </div>

          </div>

        </div>

        {/* ACTIONS */}

        <div className="mt-9 pt-7 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-3">

          <button
            disabled={saving}
            type="submit"
            className="at-primary px-7 py-3.5"
          >
            {saving
              ? "Saving..."
              : editing
              ? "✓ Save Changes"
              : "➕ Add University"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="at-secondary px-7 py-3.5"
          >
            Cancel
          </button>

        </div>

      </form>

    </section>
  );
}

// ============================================================
// SECTION TITLE
// ============================================================

function SectionTitle({
  number,
  title,
  description,
}) {
  return (
    <div className="flex items-start gap-4">

      <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 flex items-center justify-center text-xs font-black">
        {number}
      </div>

      <div>
        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          {title}
        </h3>

        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {description}
        </p>
      </div>

    </div>
  );
}

// ============================================================
// REQUIREMENT EDITOR
// ============================================================

function RequirementEditor({
  title,
  icon,
  value,
  options,
  onChange,
}) {
  const complete =
    value === "Complete" ||
    value === "Submitted";

  return (
    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">

      <div className="flex justify-between items-center gap-2">

        <div className="flex items-center gap-2">
          <span>{icon}</span>

          <p className="font-bold text-slate-900 dark:text-white">
            {title}
          </p>
        </div>

        {complete && (
          <span className="text-green-600 dark:text-green-400 font-black">
            ✓
          </span>
        )}

      </div>

      <select
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        className="at-select mt-3"
      >
        {options.map(
          (option) => (
            <option
              key={option}
              value={option}
            >
              {option}
            </option>
          )
        )}
      </select>

    </div>
  );
}

// ============================================================
// APPLICATION CARD
// ============================================================

function ApplicationCard({
  application,
  onView,
  onEdit,
  onDelete,
  deleting,
}) {
  const deadline =
    deadlineInfo(
      application.deadline
    );

  const progress = Math.min(
    100,
    Math.max(
      0,
      Number(
        application.progress || 0
      )
    )
  );

  const requirementProgress =
    calculateRequirementProgress(
      application
    );

  const checklistProgress =
    calculateChecklistProgress(
      application.checklist
    );

  return (
    <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">

      {/* TOP ACCENT */}

      <div
        className={`h-1.5 ${
          application.status ===
          "Accepted"
            ? "bg-green-500"
            : application.status ===
              "Rejected"
            ? "bg-red-500"
            : deadline.critical
            ? "bg-red-500"
            : "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600"
        }`}
      />

      <div className="p-6">

        {/* HEADER */}

        <div className="flex justify-between gap-4">

          <div className="flex gap-4 min-w-0">

            <div className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl shadow-md">
              🎓
            </div>

            <div className="min-w-0">

              <h3 className="text-xl font-black text-slate-900 dark:text-white truncate">
                {application.university}
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                {application.country ||
                  "Country not specified"}
              </p>

            </div>

          </div>

          <span
            className={`self-start text-xs font-black px-3 py-1.5 rounded-full whitespace-nowrap ${statusClass(
              application.status
            )}`}
          >
            {application.status}
          </span>

        </div>

        {/* BADGES */}

        <div className="flex flex-wrap gap-2 mt-5">

          <span
            className={`text-xs font-black px-3 py-1.5 rounded-full ${priorityClass(
              application.priority
            )}`}
          >
            ● {application.priority} Priority
          </span>

          <span
            className={`text-xs font-black px-3 py-1.5 rounded-full ${deadline.badge}`}
          >
            ⏰ {deadline.shortText}
          </span>

        </div>

        {/* DEADLINE */}

        <div className="mt-5 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60">

          <div className="flex justify-between items-center gap-4">

            <div>
              <p className="text-[10px] uppercase tracking-wider font-black text-slate-500 dark:text-slate-400">
                Application Deadline
              </p>

              <p className="font-bold text-slate-900 dark:text-white mt-1">
                {formatDeadline(
                  application.deadline
                )}
              </p>
            </div>

            <p
              className={`text-sm font-black ${deadline.className}`}
            >
              {deadline.text}
            </p>

          </div>

        </div>

        {/* PROGRESS */}

        <div className="mt-5">

          <div className="flex justify-between items-center text-sm mb-2">

            <span className="font-bold text-slate-600 dark:text-slate-400">
              Application Progress
            </span>

            <span className="font-black text-blue-600 dark:text-blue-400">
              {progress}%
            </span>

          </div>

          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">

            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 transition-all duration-700"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>

        </div>

        {/* METRICS */}

        <div className="grid grid-cols-2 gap-3 mt-5">

          <CardMetric
            label="Requirements"
            value={`${requirementProgress}%`}
          />

          <CardMetric
            label="Checklist"
            value={
              application
                .checklist
                ?.length
                ? `${checklistProgress}%`
                : "None"
            }
          />

        </div>

        {/* REQUIREMENT STATUS */}

        <div className="grid grid-cols-4 gap-2 mt-5">

          <TinyRequirement
            label="Essay"
            complete={
              application.essay ===
              "Complete"
            }
          />

          <TinyRequirement
            label="Resume"
            complete={
              application.resume ===
              "Complete"
            }
          />

          <TinyRequirement
            label="LOR"
            complete={
              application.recommendation ===
              "Complete"
            }
          />

          <TinyRequirement
            label="SAT"
            complete={
              application.sat ===
              "Submitted"
            }
          />

        </div>

        {/* NOTES */}

        {application.notes && (
          <div className="mt-5 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">

            <p className="text-[10px] font-black tracking-wider text-blue-600 dark:text-blue-400">
              NOTES
            </p>

            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
              {application.notes}
            </p>

          </div>
        )}

        {/* ACTIONS */}

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-2">

          <button
            onClick={onView}
            className="at-soft flex-1"
          >
            View Workspace →
          </button>

          <button
            onClick={onEdit}
            className="at-secondary"
          >
            ✏️
          </button>

          <button
            onClick={onDelete}
            disabled={deleting}
            className="at-danger"
          >
            {deleting
              ? "..."
              : "🗑️"}
          </button>

        </div>

      </div>

    </article>
  );
}

// ============================================================
// CARD METRIC
// ============================================================

function CardMetric({
  label,
  value,
}) {
  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">

      <p className="text-[10px] uppercase tracking-wide font-black text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="font-black text-slate-900 dark:text-white mt-1">
        {value}
      </p>

    </div>
  );
}

// ============================================================
// TINY REQUIREMENT
// ============================================================

function TinyRequirement({
  label,
  complete,
}) {
  return (
    <div
      className={`rounded-xl p-2 text-center ${
        complete
          ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
          : "bg-slate-50 dark:bg-slate-800/60 text-slate-400"
      }`}
    >
      <div className="text-xs font-black">
        {complete ? "✓" : "—"}
      </div>

      <p className="text-[9px] font-bold mt-0.5">
        {label}
      </p>
    </div>
  );
}

// ============================================================
// APPLICATION DETAILS
// ============================================================

function ApplicationDetails({
  application,
  onClose,
  onEdit,
  onDelete,
}) {
  const deadline =
    deadlineInfo(
      application.deadline
    );

  const progress = Number(
    application.progress || 0
  );

  const checklist =
    application.checklist || [];

  const checklistProgress =
    calculateChecklistProgress(
      checklist
    );

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md p-4 md:p-8 overflow-y-auto">

      <div className="min-h-full flex items-center justify-center">

        <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden">

          {/* MODAL HERO */}

          <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white p-6 md:p-8">

            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-white/10 blur-3xl" />

            <div className="relative">

              <div className="flex justify-between gap-5">

                <div className="min-w-0">

                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-100">
                    Application Workspace
                  </p>

                  <h2 className="text-3xl md:text-4xl font-black mt-2 break-words">
                    {application.university}
                  </h2>

                  <p className="text-blue-100 mt-2">
                    {application.country ||
                      "Country not specified"}
                  </p>

                </div>

                <button
                  onClick={onClose}
                  className="w-10 h-10 shrink-0 rounded-xl bg-white/10 hover:bg-white/20 transition font-bold"
                >
                  ✕
                </button>

              </div>

              <div className="mt-8">

                <div className="flex justify-between text-sm font-black mb-2">
                  <span>
                    Application Progress
                  </span>

                  <span>
                    {progress}%
                  </span>
                </div>

                <div className="h-3 rounded-full bg-white/20 overflow-hidden">

                  <div
                    className="h-full rounded-full bg-white transition-all duration-700"
                    style={{
                      width: `${progress}%`,
                    }}
                  />

                </div>

              </div>

            </div>

          </div>

          {/* MODAL BODY */}

          <div className="p-6 md:p-8">

            {/* SNAPSHOT */}

            <div className="grid md:grid-cols-4 gap-4">

              <DetailsMetric
                label="Status"
                value={
                  application.status
                }
              />

              <DetailsMetric
                label="Priority"
                value={
                  application.priority
                }
              />

              <DetailsMetric
                label="Deadline"
                value={formatDeadline(
                  application.deadline
                )}
              />

              <DetailsMetric
                label="Time Remaining"
                value={
                  deadline.shortText
                }
                valueClass={
                  deadline.className
                }
              />

            </div>

            {/* REQUIREMENTS */}

            <div className="mt-8">

              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Application Requirements
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Current status of the four core requirements.
              </p>

              <div className="grid md:grid-cols-2 gap-3 mt-4">

                <DetailRequirement
                  label="Essay"
                  value={
                    application.essay
                  }
                />

                <DetailRequirement
                  label="Resume"
                  value={
                    application.resume
                  }
                />

                <DetailRequirement
                  label="Recommendation"
                  value={
                    application.recommendation
                  }
                />

                <DetailRequirement
                  label="SAT"
                  value={
                    application.sat
                  }
                />

              </div>

            </div>

            {/* CHECKLIST */}

            <div className="mt-8">

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    Custom Checklist
                  </h3>

                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {checklist.length
                      ? `${checklistProgress}% complete`
                      : "No custom tasks"}
                  </p>
                </div>

                <span
                  className={`text-sm font-black ${deadline.className}`}
                >
                  {deadline.text}
                </span>

              </div>

              <div className="space-y-2 mt-4">

                {checklist.length ? (
                  checklist.map(
                    (task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                      >

                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            task.completed
                              ? "bg-blue-600 text-white"
                              : "border-2 border-slate-300 dark:border-slate-600"
                          }`}
                        >
                          {task.completed
                            ? "✓"
                            : ""}
                        </span>

                        <span
                          className={
                            task.completed
                              ? "line-through text-slate-400"
                              : "text-slate-700 dark:text-slate-300"
                          }
                        >
                          {task.title}
                        </span>

                      </div>
                    )
                  )
                ) : (
                  <div className="py-6 text-center rounded-xl bg-slate-50 dark:bg-slate-800/60">
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No custom checklist items.
                    </p>
                  </div>
                )}

              </div>

            </div>

            {/* NOTES */}

            <div className="mt-8">

              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Application Notes
              </h3>

              <div className="mt-4 p-5 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">

                {application.notes ? (
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-7">
                    {application.notes}
                  </p>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400">
                    No notes have been added yet.
                  </p>
                )}

              </div>

            </div>

            {/* ACTIONS */}

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-3">

              <button
                onClick={onEdit}
                className="at-primary flex-1 py-3"
              >
                ✏️ Edit Application
              </button>

              <button
                onClick={onDelete}
                className="at-danger py-3"
              >
                🗑️ Delete
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

// ============================================================
// DETAILS METRIC
// ============================================================

function DetailsMetric({
  label,
  value,
  valueClass = "text-slate-900 dark:text-white",
}) {
  return (
    <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4">

      <p className="text-[10px] uppercase tracking-wider font-black text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p
        className={`font-black mt-1 ${valueClass}`}
      >
        {value}
      </p>

    </div>
  );
}

// ============================================================
// DETAIL REQUIREMENT
// ============================================================

function DetailRequirement({
  label,
  value,
}) {
  const complete =
    value === "Complete" ||
    value === "Submitted";

  return (
    <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">

      <span className="font-bold text-slate-700 dark:text-slate-300">
        {label}
      </span>

      <span
        className={`text-xs font-black px-3 py-1.5 rounded-full ${
          complete
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
        }`}
      >
        {complete
          ? `✓ ${value}`
          : value}
      </span>

    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================

function EmptyState({
  hasApplications,
  onAdd,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg p-12 md:p-16 text-center">

      <div className="text-6xl">
        {hasApplications
          ? "🔎"
          : "🎓"}
      </div>

      <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-5">
        {hasApplications
          ? "No Matching Applications"
          : "No Applications Yet"}
      </h3>

      <p className="max-w-lg mx-auto mt-3 text-slate-500 dark:text-slate-400">
        {hasApplications
          ? "Try changing your search, status filter, priority filter, or sorting."
          : "Add your first university to start building your application command center."}
      </p>

      {!hasApplications && (
        <button
          onClick={onAdd}
          className="at-primary mt-6 px-7 py-3"
        >
          + Add First Application
        </button>
      )}

    </div>
  );
}

// ============================================================
// FORM INPUT
// ============================================================

function FieldInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}) {
  return (
    <div>
      <label className="at-label">
        {label}
      </label>

      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="at-input"
      />
    </div>
  );
}

// ============================================================
// FORM SELECT
// ============================================================

function FieldSelect({
  label,
  name,
  value,
  onChange,
  options,
}) {
  return (
    <div>
      <label className="at-label">
        {label}
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className="at-select"
      >
        {options.map(
          (option) => (
            <option
              key={option}
              value={option}
            >
              {option}
            </option>
          )
        )}
      </select>
    </div>
  );
}