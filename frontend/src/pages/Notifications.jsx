import {
  useEffect,
  useMemo,
  useState,
} from "react";

import toast from "react-hot-toast";

import Sidebar from "../components/sidebar/Sidebar";

import {
  subscribeToNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
} from "../services/notificationService";

import { auth } from "../firebase";

import {
  onAuthStateChanged,
} from "firebase/auth";

// ============================================================
// FILTERS
// ============================================================

const FILTERS = [
  "All",
  "Unread",
  "Resume",
  "Essay",
  "Scholarships",
  "Deadlines",
  "Interview",
  "Admissions",
  "Profile",
  "AI",
];

// ============================================================
// ICON
// ============================================================

function NotificationIcon({
  notification,
}) {
  return (
    <div
      className={`
        relative
        flex
        h-14
        w-14
        flex-shrink-0
        items-center
        justify-center
        rounded-2xl
        text-2xl
        text-white
        shadow-lg
        ${notification.color}
      `}
    >
      <span>
        {notification.icon}
      </span>

      {notification.new && (
        <span
          className="
            absolute
            -right-1
            -top-1
            h-4
            w-4
            rounded-full
            border-2
            border-white
            bg-red-500
            dark:border-slate-900
          "
        />
      )}
    </div>
  );
}

// ============================================================
// PRIORITY BADGE
// ============================================================

function PriorityBadge({
  priority,
}) {
  const styles = {
    success:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400",

    info:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400",

    warning:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400",
  };

  const labels = {
    success: "Update",
    info: "Information",
    warning: "Important",
  };

  return (
    <span
      className={`
        rounded-full
        px-3
        py-1
        text-xs
        font-semibold
        ${styles[priority] || styles.info}
      `}
    >
      {labels[priority] || "Notification"}
    </span>
  );
}

// ============================================================
// TIME FORMATTER
// ============================================================

function formatNotificationTime(
  createdAt
) {
  if (!createdAt) {
    return "Just now";
  }

  try {
    const date =
      typeof createdAt.toDate ===
      "function"
        ? createdAt.toDate()
        : new Date(createdAt);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return "Recently";
    }

    const now =
      new Date();

    const difference =
      now.getTime() -
      date.getTime();

    const seconds =
      Math.floor(
        difference / 1000
      );

    if (seconds < 60) {
      return "Just now";
    }

    const minutes =
      Math.floor(
        seconds / 60
      );

    if (minutes < 60) {
      return `${minutes} ${
        minutes === 1
          ? "minute"
          : "minutes"
      } ago`;
    }

    const hours =
      Math.floor(
        minutes / 60
      );

    if (hours < 24) {
      return `${hours} ${
        hours === 1
          ? "hour"
          : "hours"
      } ago`;
    }

    const days =
      Math.floor(
        hours / 24
      );

    if (days < 7) {
      return `${days} ${
        days === 1
          ? "day"
          : "days"
      } ago`;
    }

    return date.toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  } catch {
    return "Recently";
  }
}

// ============================================================
// PAGE
// ============================================================

export default function Notifications() {
  const [
    notifications,
    setNotifications,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    activeFilter,
    setActiveFilter,
  ] = useState("All");

  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);

  // ==========================================================
  // REAL-TIME AUTH + NOTIFICATION LISTENER
  // ==========================================================

  useEffect(() => {
    let unsubscribeNotifications =
      null;

    const unsubscribeAuth =
      onAuthStateChanged(
        auth,
        (user) => {
          // --------------------------------------------------
          // USER LOGGED OUT
          // --------------------------------------------------

          if (!user) {
            setNotifications([]);
            setLoading(false);

            if (
              unsubscribeNotifications
            ) {
              unsubscribeNotifications();
              unsubscribeNotifications =
                null;
            }

            return;
          }

          // --------------------------------------------------
          // USER LOGGED IN
          // --------------------------------------------------

          setLoading(true);

          unsubscribeNotifications =
            subscribeToNotifications(
              (data) => {
                setNotifications(
                  data
                );

                setLoading(false);
              },
              (error) => {
                console.error(
                  "Notification listener error:",
                  error
                );

                setLoading(false);

                toast.error(
                  "Failed to load notifications."
                );
              },
              user.uid
            );
        }
      );

    return () => {
      unsubscribeAuth();

      if (
        unsubscribeNotifications
      ) {
        unsubscribeNotifications();
      }
    };
  }, []);

  // ==========================================================
  // UNREAD COUNT
  // ==========================================================

  const unreadCount =
    notifications.filter(
      (notification) =>
        notification.new
    ).length;

  // ==========================================================
  // FILTER
  // ==========================================================

  const filteredNotifications =
    useMemo(() => {
      if (
        activeFilter ===
        "All"
      ) {
        return notifications;
      }

      if (
        activeFilter ===
        "Unread"
      ) {
        return notifications.filter(
          (notification) =>
            notification.new
        );
      }

      return notifications.filter(
        (notification) =>
          notification.category ===
          activeFilter
      );
    }, [
      notifications,
      activeFilter,
    ]);

  // ==========================================================
  // MARK ONE AS READ
  // ==========================================================

  async function handleMarkAsRead(
    notificationId
  ) {
    try {
      setActionLoading(true);

      await markNotificationAsRead(
        notificationId
      );

      // Real-time listener will update UI.
    } catch (error) {
      console.error(
        "Failed to mark notification as read:",
        error
      );

      toast.error(
        "Unable to update notification."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // ==========================================================
  // MARK ALL AS READ
  // ==========================================================

  async function handleMarkAllRead() {
    if (
      unreadCount === 0
    ) {
      return;
    }

    try {
      setActionLoading(true);

      await markAllNotificationsAsRead();

      toast.success(
        "All notifications marked as read."
      );
    } catch (error) {
      console.error(
        "Failed to mark all notifications as read:",
        error
      );

      toast.error(
        "Unable to mark notifications as read."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // ==========================================================
  // DELETE ONE
  // ==========================================================

  async function handleDelete(
    notificationId
  ) {
    try {
      setActionLoading(true);

      await deleteNotification(
        notificationId
      );

      // Real-time listener removes it.
    } catch (error) {
      console.error(
        "Failed to delete notification:",
        error
      );

      toast.error(
        "Unable to dismiss notification."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // ==========================================================
  // CLEAR ALL
  // ==========================================================

  async function handleClearAll() {
    if (
      notifications.length ===
      0
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        "Clear all notifications?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(true);

      await clearAllNotifications();

      toast.success(
        "Notifications cleared."
      );
    } catch (error) {
      console.error(
        "Failed to clear notifications:",
        error
      );

      toast.error(
        "Unable to clear notifications."
      );
    } finally {
      setActionLoading(false);
    }
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <>
      <Sidebar />

      <main
        className="
          ml-72
          min-h-screen
          bg-slate-100
          px-6
          py-8
          transition-colors
          duration-300
          dark:bg-slate-950
          lg:px-10
        "
      >
        <div className="mx-auto max-w-7xl">

          {/* =================================================
              HERO
          ================================================= */}

          <section
            className="
              relative
              overflow-hidden
              rounded-[2rem]
              bg-gradient-to-br
              from-blue-600
              via-indigo-600
              to-purple-700
              p-8
              text-white
              shadow-2xl
              lg:p-10
            "
          >
            <div
              className="
                pointer-events-none
                absolute
                -right-20
                -top-24
                h-72
                w-72
                rounded-full
                bg-white/10
                blur-3xl
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                -bottom-32
                left-1/3
                h-72
                w-72
                rounded-full
                bg-cyan-400/10
                blur-3xl
              "
            />

            <div
              className="
                relative
                z-10
                flex
                flex-col
                gap-8
                lg:flex-row
                lg:items-center
                lg:justify-between
              "
            >
              <div>
                <div
                  className="
                    mb-5
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-white/20
                    bg-white/10
                    px-4
                    py-2
                    text-sm
                    font-semibold
                    backdrop-blur-md
                  "
                >
                  <span
                    className="
                      h-2
                      w-2
                      animate-pulse
                      rounded-full
                      bg-emerald-300
                    "
                  />

                  EduBridgeAI Updates
                </div>

                <h1
                  className="
                    text-4xl
                    font-extrabold
                    tracking-tight
                    sm:text-5xl
                  "
                >
                  Notifications
                </h1>

                <p
                  className="
                    mt-4
                    max-w-2xl
                    text-base
                    leading-7
                    text-blue-100
                    sm:text-lg
                  "
                >
                  Stay on top of your admissions
                  journey with personalized
                  updates, AI insights,
                  scholarship opportunities,
                  and important deadlines.
                </p>

                <div
                  className="
                    mt-7
                    flex
                    flex-wrap
                    gap-3
                  "
                >
                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/10
                      px-5
                      py-3
                      backdrop-blur-md
                    "
                  >
                    <p className="text-xs font-medium text-blue-100">
                      Total
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {notifications.length}
                    </p>
                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/10
                      px-5
                      py-3
                      backdrop-blur-md
                    "
                  >
                    <p className="text-xs font-medium text-blue-100">
                      Unread
                    </p>

                    <p className="mt-1 text-2xl font-bold">
                      {unreadCount}
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="
                  flex
                  flex-shrink-0
                  flex-col
                  gap-3
                "
              >
                {unreadCount > 0 && (
                  <button
                    disabled={
                      actionLoading
                    }
                    onClick={
                      handleMarkAllRead
                    }
                    className="
                      rounded-2xl
                      bg-white
                      px-6
                      py-3.5
                      font-bold
                      text-blue-700
                      shadow-lg
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:shadow-xl
                      active:scale-95
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    ✓ Mark all as read
                  </button>
                )}

                {notifications.length >
                  0 && (
                  <button
                    disabled={
                      actionLoading
                    }
                    onClick={
                      handleClearAll
                    }
                    className="
                      rounded-2xl
                      border
                      border-white/20
                      bg-white/10
                      px-6
                      py-3.5
                      font-semibold
                      text-white
                      backdrop-blur-md
                      transition-all
                      duration-200
                      hover:bg-white/20
                      active:scale-95
                      disabled:cursor-not-allowed
                      disabled:opacity-50
                    "
                  >
                    Clear notifications
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* =================================================
              FILTER BAR
          ================================================= */}

          <section
            className="
              mt-8
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-3
              shadow-sm
              dark:border-slate-800
              dark:bg-slate-900
            "
          >
            <div
              className="
                flex
                gap-2
                overflow-x-auto
                pb-1
              "
            >
              {FILTERS.map(
                (filter) => {
                  const count =
                    filter ===
                    "Unread"
                      ? unreadCount
                      : filter ===
                        "All"
                      ? notifications.length
                      : notifications.filter(
                          (
                            notification
                          ) =>
                            notification.category ===
                            filter
                        ).length;

                  const active =
                    activeFilter ===
                    filter;

                  return (
                    <button
                      key={
                        filter
                      }
                      onClick={() =>
                        setActiveFilter(
                          filter
                        )
                      }
                      className={`
                        flex
                        flex-shrink-0
                        items-center
                        gap-2
                        rounded-xl
                        px-4
                        py-2.5
                        text-sm
                        font-semibold
                        transition-all
                        duration-200

                        ${
                          active
                            ? "bg-blue-600 text-white shadow-md"
                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        }
                      `}
                    >
                      {filter}

                      <span
                        className={`
                          rounded-full
                          px-2
                          py-0.5
                          text-xs

                          ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                          }
                        `}
                      >
                        {count}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* =================================================
              LIST HEADER
          ================================================= */}

          <section className="mt-8">
            <div
              className="
                mb-5
                flex
                items-center
                justify-between
              "
            >
              <div>
                <h2
                  className="
                    text-2xl
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  {activeFilter ===
                  "All"
                    ? "All notifications"
                    : activeFilter}
                </h2>

                <p
                  className="
                    mt-1
                    text-sm
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  {
                    filteredNotifications.length
                  }{" "}
                  {filteredNotifications.length ===
                  1
                    ? "notification"
                    : "notifications"}
                </p>
              </div>

              {unreadCount >
                0 && (
                <div
                  className="
                    hidden
                    items-center
                    gap-2
                    rounded-full
                    bg-red-50
                    px-4
                    py-2
                    text-sm
                    font-semibold
                    text-red-600
                    dark:bg-red-950/30
                    dark:text-red-400
                    sm:flex
                  "
                >
                  <span
                    className="
                      h-2
                      w-2
                      rounded-full
                      bg-red-500
                    "
                  />

                  {unreadCount} unread
                </div>
              )}
            </div>

            {/* =================================================
                LOADING
            ================================================= */}

            {loading ? (
              <div
                className="
                  rounded-3xl
                  border
                  border-slate-200
                  bg-white
                  px-6
                  py-20
                  text-center
                  shadow-sm
                  dark:border-slate-800
                  dark:bg-slate-900
                "
              >
                <div
                  className="
                    mx-auto
                    h-12
                    w-12
                    animate-spin
                    rounded-full
                    border-4
                    border-slate-200
                    border-t-blue-600
                    dark:border-slate-700
                    dark:border-t-blue-400
                  "
                />

                <p
                  className="
                    mt-5
                    font-semibold
                    text-slate-600
                    dark:text-slate-300
                  "
                >
                  Loading notifications...
                </p>
              </div>
            ) : filteredNotifications.length ===
              0 ? (
              <div
                className="
                  rounded-3xl
                  border
                  border-slate-200
                  bg-white
                  px-6
                  py-20
                  text-center
                  shadow-sm
                  dark:border-slate-800
                  dark:bg-slate-900
                "
              >
                <div
                  className="
                    mx-auto
                    flex
                    h-20
                    w-20
                    items-center
                    justify-center
                    rounded-3xl
                    bg-slate-100
                    text-4xl
                    dark:bg-slate-800
                  "
                >
                  🔔
                </div>

                <h3
                  className="
                    mt-6
                    text-2xl
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  You're all caught up
                </h3>

                <p
                  className="
                    mx-auto
                    mt-3
                    max-w-md
                    leading-7
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  There are no notifications
                  in this category right now.
                  We'll let you know when
                  something important happens.
                </p>

                {activeFilter !==
                  "All" && (
                  <button
                    onClick={() =>
                      setActiveFilter(
                        "All"
                      )
                    }
                    className="
                      mt-6
                      rounded-xl
                      bg-blue-600
                      px-5
                      py-3
                      font-semibold
                      text-white
                      transition
                      hover:bg-blue-700
                    "
                  >
                    View all notifications
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredNotifications.map(
                  (notification) => (
                    <article
                      key={
                        notification.id
                      }
                      className={`
                        group
                        relative
                        overflow-hidden
                        rounded-3xl
                        border
                        bg-white
                        p-6
                        shadow-sm
                        transition-all
                        duration-300
                        hover:-translate-y-0.5
                        hover:shadow-xl
                        dark:bg-slate-900

                        ${
                          notification.new
                            ? "border-blue-200 dark:border-blue-900/60"
                            : "border-slate-200 dark:border-slate-800"
                        }
                      `}
                    >
                      {notification.new && (
                        <div
                          className="
                            absolute
                            left-0
                            top-0
                            h-full
                            w-1
                            bg-blue-600
                          "
                        />
                      )}

                      <div
                        className="
                          flex
                          flex-col
                          gap-5
                          sm:flex-row
                        "
                      >
                        <NotificationIcon
                          notification={
                            notification
                          }
                        />

                        <div className="min-w-0 flex-1">
                          <div
                            className="
                              flex
                              flex-col
                              gap-3
                              sm:flex-row
                              sm:items-start
                              sm:justify-between
                            "
                          >
                            <div>
                              <div
                                className="
                                  flex
                                  flex-wrap
                                  items-center
                                  gap-3
                                "
                              >
                                <h3
                                  className="
                                    text-lg
                                    font-bold
                                    text-slate-900
                                    dark:text-white
                                  "
                                >
                                  {
                                    notification.title
                                  }
                                </h3>

                                {notification.new && (
                                  <span
                                    className="
                                      rounded-full
                                      bg-red-500
                                      px-2.5
                                      py-1
                                      text-[10px]
                                      font-extrabold
                                      tracking-wider
                                      text-white
                                    "
                                  >
                                    NEW
                                  </span>
                                )}
                              </div>

                              <div
                                className="
                                  mt-2
                                  flex
                                  flex-wrap
                                  items-center
                                  gap-2
                                "
                              >
                                <span
                                  className="
                                    text-xs
                                    font-medium
                                    text-slate-400
                                  "
                                >
                                  {
                                    notification.category
                                  }
                                </span>

                                <span
                                  className="
                                    text-slate-300
                                    dark:text-slate-600
                                  "
                                >
                                  •
                                </span>

                                <PriorityBadge
                                  priority={
                                    notification.priority
                                  }
                                />
                              </div>
                            </div>

                            <span
                              className="
                                flex-shrink-0
                                text-sm
                                font-medium
                                text-slate-400
                              "
                            >
                              {formatNotificationTime(
                                notification.createdAt
                              )}
                            </span>
                          </div>

                          <p
                            className="
                              mt-4
                              max-w-3xl
                              leading-7
                              text-slate-600
                              dark:text-slate-400
                            "
                          >
                            {
                              notification.description
                            }
                          </p>

                          <div
                            className="
                              mt-5
                              flex
                              flex-wrap
                              gap-2
                            "
                          >
                            {notification.new && (
                              <button
                                disabled={
                                  actionLoading
                                }
                                onClick={() =>
                                  handleMarkAsRead(
                                    notification.id
                                  )
                                }
                                className="
                                  rounded-xl
                                  border
                                  border-slate-200
                                  bg-white
                                  px-4
                                  py-2
                                  text-sm
                                  font-semibold
                                  text-slate-600
                                  transition
                                  hover:border-blue-200
                                  hover:bg-blue-50
                                  hover:text-blue-600
                                  disabled:opacity-50
                                  dark:border-slate-700
                                  dark:bg-slate-800
                                  dark:text-slate-300
                                  dark:hover:bg-blue-950/30
                                  dark:hover:text-blue-400
                                "
                              >
                                ✓ Mark as read
                              </button>
                            )}

                            <button
                              disabled={
                                actionLoading
                              }
                              onClick={() =>
                                handleDelete(
                                  notification.id
                                )
                              }
                              className="
                                rounded-xl
                                px-4
                                py-2
                                text-sm
                                font-semibold
                                text-slate-400
                                transition
                                hover:bg-red-50
                                hover:text-red-600
                                disabled:opacity-50
                                dark:hover:bg-red-950/30
                                dark:hover:text-red-400
                              "
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>

          {/* =================================================
              FOOTER
          ================================================= */}

          <section
            className="
              mt-10
              rounded-3xl
              border
              border-blue-100
              bg-gradient-to-br
              from-blue-50
              via-indigo-50
              to-purple-50
              p-7
              dark:border-slate-800
              dark:from-slate-900
              dark:via-slate-900
              dark:to-slate-800
            "
          >
            <div
              className="
                flex
                flex-col
                gap-5
                sm:flex-row
                sm:items-center
              "
            >
              <div
                className="
                  flex
                  h-14
                  w-14
                  flex-shrink-0
                  items-center
                  justify-center
                  rounded-2xl
                  bg-blue-600
                  text-2xl
                  text-white
                  shadow-lg
                "
              >
                ✨
              </div>

              <div>
                <h3
                  className="
                    text-lg
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  Smart notifications are
                  working for you
                </h3>

                <p
                  className="
                    mt-1
                    max-w-3xl
                    leading-6
                    text-slate-600
                    dark:text-slate-400
                  "
                >
                  EduBridgeAI keeps track of
                  important admissions activity
                  so you can focus on building
                  the strongest possible
                  application.
                </p>
              </div>
            </div>
          </section>

        </div>
      </main>
    </>
  );
}