import { useEffect, useState } from "react";

import { motion } from "framer-motion";

import {
  BellAlertIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";

import { Link } from "react-router-dom";

import { useTheme } from "../../context/ThemeContext";

import { auth } from "../../firebase";

import {
  onAuthStateChanged,
} from "firebase/auth";

import {
  subscribeToNotifications,
} from "../../services/notificationService";

export default function SidebarTopBar() {
  const { darkMode, toggleTheme } =
    useTheme();

  // ==========================================================
  // UNREAD NOTIFICATION COUNT
  // ==========================================================

  const [
    unreadCount,
    setUnreadCount,
  ] = useState(0);

  // ==========================================================
  // REAL-TIME NOTIFICATION LISTENER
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
            setUnreadCount(0);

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

          unsubscribeNotifications =
            subscribeToNotifications(
              (notifications) => {
                const unread =
                  notifications.filter(
                    (notification) =>
                      notification.new
                  ).length;

                setUnreadCount(unread);
              },
              (error) => {
                console.error(
                  "Sidebar notification listener error:",
                  error
                );

                setUnreadCount(0);
              },
              user.uid
            );
        }
      );

    // --------------------------------------------------------
    // CLEANUP
    // --------------------------------------------------------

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
  // HAS UNREAD NOTIFICATIONS
  // ==========================================================

  const hasUnreadNotifications =
    unreadCount > 0;

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">

      {/* ====================================================
          NOTIFICATIONS
      ==================================================== */}

      <motion.div
        whileHover={{
          scale: 1.08,
        }}
        whileTap={{
          scale: 0.95,
        }}
      >
        <Link
          to="/notifications"
          className="
            relative
            flex
            h-12
            w-12
            items-center
            justify-center

            rounded-2xl

            border
            border-slate-200
            dark:border-slate-700

            bg-white/80
            dark:bg-slate-800/80

            backdrop-blur-xl

            shadow-lg

            transition-all
            duration-300

            hover:shadow-blue-500/20
            hover:border-blue-500/40
          "
        >

          <BellAlertIcon
            className="
              h-6
              w-6
              text-slate-700
              dark:text-white
            "
          />

          {/* ==================================================
              NOTIFICATION BADGE
          ================================================== */}

          {hasUnreadNotifications && (
            <span
              className="
                absolute
                right-2
                top-2
                flex
                h-3
                w-3
              "
              aria-label={`${unreadCount} unread notifications`}
            >

              <span
                className="
                  absolute
                  inline-flex
                  h-full
                  w-full
                  animate-ping
                  rounded-full
                  bg-red-500
                  opacity-75
                "
              />

              <span
                className="
                  relative
                  inline-flex
                  h-3
                  w-3
                  rounded-full
                  bg-red-500
                "
              />

            </span>
          )}

        </Link>
      </motion.div>

      {/* ====================================================
          THEME TOGGLE
      ==================================================== */}

      <motion.button
        type="button"
        whileHover={{
          rotate: 180,
          scale: 1.08,
        }}
        whileTap={{
          scale: 0.92,
        }}
        transition={{
          duration: 0.4,
        }}
        onClick={toggleTheme}
        className="
          flex
          h-12
          w-12
          items-center
          justify-center

          rounded-2xl

          border
          border-slate-200
          dark:border-slate-700

          bg-white/80
          dark:bg-slate-800/80

          backdrop-blur-xl

          shadow-lg

          transition-all
          duration-300

          hover:shadow-yellow-500/20
          hover:border-yellow-400/40
        "
      >
        {darkMode ? (
          <SunIcon
            className="
              h-6
              w-6
              text-yellow-400
            "
          />
        ) : (
          <MoonIcon
            className="
              h-6
              w-6
              text-slate-700
            "
          />
        )}
      </motion.button>

    </div>
  );
}