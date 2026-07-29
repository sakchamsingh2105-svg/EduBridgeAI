import {
  HomeIcon,
  ChatBubbleLeftRightIcon,
  DocumentTextIcon,
  FolderIcon,
  AcademicCapIcon,
  RocketLaunchIcon,
  Cog6ToothIcon,
  UserCircleIcon,
  ArrowLeftOnRectangleIcon,
  BellAlertIcon,
  MoonIcon,
  SunIcon,
} from "@heroicons/react/24/outline";

import { useNavigate, useLocation, Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useTheme } from "../context/ThemeContext";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const { darkMode, toggleTheme } = useTheme();

  const logout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const menu = [
    {
      title: "Dashboard",
      icon: HomeIcon,
      path: "/dashboard",
    },

    {
      title: "AI Teacher",
      icon: ChatBubbleLeftRightIcon,
      path: "/chat",
    },

    {
      title: "Essay Reviewer",
      icon: DocumentTextIcon,
      path: "/essay-reviewer",
    },

    {
      title: "Resume Analyzer",
      icon: FolderIcon,
      path: "/resume",
    },

    {
      title: "Resume History",
      icon: FolderIcon,
      path: "/history",
    },

    {
      title: "College Matcher",
      icon: AcademicCapIcon,
      path: "/college-matcher",
    },

    {
      title: "Saved Universities",
      icon: FolderIcon,
      path: "/saved-universities",
    },

    // ✅ Added
    {
      title: "Application Tracker",
      icon: FolderIcon,
      path: "/application-tracker",
    },

    {
      title: "Admission Plan",
      icon: RocketLaunchIcon,
      path: "/action-plan",
    },

    {
      title: "Profile",
      icon: UserCircleIcon,
      path: "/profile",
    },

    {
      title: "Settings",
      icon: Cog6ToothIcon,
      path: "/settings",
    },
  ];

  return (
    <div
      className="
fixed
left-0
top-0
w-72
h-screen
flex
flex-col
shadow-2xl
transition-colors
duration-300

bg-white
text-slate-900
border-r
border-slate-200

dark:bg-slate-900
dark:text-white
dark:border-slate-800
"
    >
      {/* Logo */}

      <div
        className="
px-8
py-8
border-b
border-slate-200
dark:border-slate-800
"
      >
        <h1 className="text-3xl font-extrabold tracking-wide">
          EduBridgeAI
        </h1>

        <p className="text-slate-500 dark:text-slate-400 mt-2">
          AI College Admission Platform
        </p>
      </div>

      {/* Top Buttons */}

      <div className="flex justify-between items-center px-6 py-5">
        <Link
          to="/notifications"
          className="
relative
p-3
rounded-xl
transition

bg-slate-100
hover:bg-slate-200

dark:bg-slate-800
dark:hover:bg-slate-700
"
        >
          <BellAlertIcon className="w-6 h-6" />

          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500"></span>
        </Link>

        <button
          onClick={toggleTheme}
          className="
flex
items-center
gap-2
px-4
py-3
rounded-xl
transition

bg-slate-100
hover:bg-slate-200

dark:bg-slate-800
dark:hover:bg-slate-700
"
        >
          {darkMode ? (
            <SunIcon className="w-5 h-5" />
          ) : (
            <MoonIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Navigation */}

      <div className="flex-1 overflow-y-auto px-4">

              {menu.map((item) => {
          const active = location.pathname === item.path;

          return (
            <button
              key={item.title}
              onClick={() => navigate(item.path)}
              className={`
                w-full
                flex
                items-center
                gap-4
                px-5
                py-4
                rounded-xl
                mb-2
                transition-all
                duration-300

                ${
                  active
                    ? "bg-blue-600 text-white shadow-lg"
                    : `
                    text-slate-700
                    hover:bg-slate-100

                    dark:text-slate-200
                    dark:hover:bg-slate-800
                  `
                }
              `}
            >
              <item.icon className="w-6 h-6" />

              <span className="font-medium">
                {item.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Section */}

      <div
        className="
border-t
border-slate-200
dark:border-slate-800
p-5
"
      >
        {/* User */}

        <div className="flex items-center gap-4 mb-5">

          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-lg text-white">
            {auth.currentUser?.email?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="flex-1 overflow-hidden">

            <p className="font-semibold truncate">
              {auth.currentUser?.displayName || "Student"}
            </p>

            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
              {auth.currentUser?.email}
            </p>

          </div>

        </div>

        {/* Logout */}

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 rounded-xl bg-red-600 hover:bg-red-700 transition py-3 font-semibold text-white"
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5" />
          Logout
        </button>

        {/* Version */}

        <div className="mt-5 text-center">

          <p className="text-xs text-slate-400 dark:text-slate-500">
            EduBridgeAI v1.0
          </p>

        </div>

      </div>

    </div>
  );
}