import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  motion,
  AnimatePresence,
} from "framer-motion";

import {
  Bell,
  Search,
  Settings,
  UserCircle2,
  FileText,
  GraduationCap,
  Award,
  Mic,
  MessageCircle,
  Target,
  ClipboardCheck,
  TrendingUp,
  Route,
  Sparkles,
  History,
  User,
  X,
} from "lucide-react";

import { auth } from "../../firebase";

import {
  onAuthStateChanged,
} from "firebase/auth";

import {
  subscribeToNotifications,
} from "../../services/notificationService";

// ============================================================
// DASHBOARD SEARCH ITEMS
// ============================================================

const searchItems = [
  {
    title: "AI Assistant",
    description: "Chat with your AI admission mentor",
    keywords: [
      "ai",
      "assistant",
      "mentor",
      "chat",
      "admission",
      "help",
    ],
    icon: MessageCircle,
    route: "/chat",
    category: "AI Tools",
  },

  {
    title: "Resume Analyzer",
    description: "Analyze and improve your resume",
    keywords: [
      "resume",
      "cv",
      "analyzer",
      "ats",
      "review",
    ],
    icon: FileText,
    route: "/resume",
    category: "AI Tools",
  },

  {
    title: "Resume History",
    description: "View your previous resume reviews",
    keywords: [
      "resume",
      "cv",
      "history",
      "previous",
      "reviews",
    ],
    icon: History,
    route: "/history",
    category: "AI Tools",
  },

  {
    title: "Essay Reviewer",
    description: "Get AI feedback on your college essays",
    keywords: [
      "essay",
      "writing",
      "common app",
      "review",
      "personal statement",
    ],
    icon: FileText,
    route: "/essay-reviewer",
    category: "AI Tools",
  },

  {
    title: "College Recommendations",
    description: "Discover universities matching your profile",
    keywords: [
      "college",
      "university",
      "universities",
      "recommendation",
      "recommendations",
      "schools",
    ],
    icon: GraduationCap,
    route: "/college-recommendation",
    category: "Universities",
  },

  {
    title: "Scholarship Finder",
    description: "Find scholarships and financial aid opportunities",
    keywords: [
      "scholarship",
      "scholarships",
      "financial aid",
      "funding",
      "money",
      "aid",
    ],
    icon: Award,
    route: "/scholarships",
    category: "Funding",
  },

  {
    title: "AI Interview Coach",
    description: "Practice university admission interviews",
    keywords: [
      "interview",
      "interviews",
      "mock interview",
      "practice",
      "speaking",
    ],
    icon: Mic,
    route: "/interview-coach",
    category: "AI Tools",
  },

  {
    title: "College Matcher",
    description: "Compare your profile with universities",
    keywords: [
      "matcher",
      "match",
      "college",
      "university",
      "compare",
    ],
    icon: Target,
    route: "/college-matcher",
    category: "Universities",
  },

  {
    title: "Action Plan",
    description: "Build your personalized admission action plan",
    keywords: [
      "action",
      "plan",
      "roadmap",
      "tasks",
      "strategy",
    ],
    icon: Route,
    route: "/action-plan",
    category: "Planning",
  },

  {
    title: "Admission Predictor",
    description: "Analyze your admission chances",
    keywords: [
      "predictor",
      "prediction",
      "chance",
      "chances",
      "admission",
      "probability",
    ],
    icon: TrendingUp,
    route: "/admission-predictor",
    category: "Analytics",
  },

  {
    title: "Application Tracker",
    description: "Track your college applications",
    keywords: [
      "application",
      "applications",
      "tracker",
      "tracking",
      "deadline",
      "deadlines",
    ],
    icon: ClipboardCheck,
    route: "/application-tracker",
    category: "Applications",
  },

  {
    title: "Profile",
    description: "View and update your admission profile",
    keywords: [
      "profile",
      "student",
      "personal",
      "information",
      "settings",
    ],
    icon: User,
    route: "/profile",
    category: "Account",
  },
];

// ============================================================
// COMPONENT
// ============================================================

export default function DashboardHeader({
  profile,
}) {
  const navigate = useNavigate();

  const fullName =
    profile?.fullName ||
    profile?.name ||
    "Student";

  // ----------------------------------------------------------
  // SEARCH STATE
  // ----------------------------------------------------------

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");

  const [
    searchOpen,
    setSearchOpen,
  ] = useState(false);

  const [
    selectedIndex,
    setSelectedIndex,
  ] = useState(0);

  const searchRef =
    useRef(null);

  const inputRef =
    useRef(null);

  // ----------------------------------------------------------
  // NOTIFICATION STATE
  // ----------------------------------------------------------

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
          // LOGGED OUT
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
          // LOGGED IN
          // --------------------------------------------------

          unsubscribeNotifications =
            subscribeToNotifications(
              (notifications) => {
                const unread =
                  notifications.filter(
                    (notification) =>
                      notification.new
                  ).length;

                setUnreadCount(
                  unread
                );
              },
              (error) => {
                console.error(
                  "Dashboard notification listener error:",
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

  // ----------------------------------------------------------
  // UNREAD STATE
  // ----------------------------------------------------------

  const hasUnreadNotifications =
    unreadCount > 0;

  // ----------------------------------------------------------
  // SEARCH RESULTS
  // ----------------------------------------------------------

  const searchResults =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      if (!query) {
        return [];
      }

      return searchItems
        .map((item) => {
          const title =
            item.title.toLowerCase();

          const description =
            item.description.toLowerCase();

          const exactTitleMatch =
            title === query;

          const titleStartsWith =
            title.startsWith(query);

          const titleContains =
            title.includes(query);

          const descriptionContains =
            description.includes(query);

          const keywordMatch =
            item.keywords.some(
              (keyword) =>
                keyword
                  .toLowerCase()
                  .includes(query)
            );

          let score = 0;

          if (exactTitleMatch) {
            score += 100;
          }

          if (titleStartsWith) {
            score += 80;
          }

          if (titleContains) {
            score += 60;
          }

          if (keywordMatch) {
            score += 40;
          }

          if (descriptionContains) {
            score += 20;
          }

          return {
            ...item,
            score,
          };
        })
        .filter(
          (item) =>
            item.score > 0
        )
        .sort(
          (a, b) =>
            b.score - a.score
        )
        .slice(0, 7);
    }, [searchQuery]);

  // ----------------------------------------------------------
  // RESET SEARCH SELECTION
  // ----------------------------------------------------------

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // ----------------------------------------------------------
  // CLOSE SEARCH WHEN CLICKING OUTSIDE
  // ----------------------------------------------------------

  useEffect(() => {
    function handleClickOutside(
      event
    ) {
      if (
        searchRef.current &&
        !searchRef.current.contains(
          event.target
        )
      ) {
        setSearchOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // ----------------------------------------------------------
  // KEYBOARD SHORTCUT
  // ----------------------------------------------------------

  useEffect(() => {
    function handleKeyboard(
      event
    ) {
      // "/" focuses search

      if (
        event.key === "/" &&
        document.activeElement?.tagName !==
          "INPUT" &&
        document.activeElement?.tagName !==
          "TEXTAREA"
      ) {
        event.preventDefault();

        inputRef.current?.focus();

        setSearchOpen(true);
      }

      // Escape closes search

      if (
        event.key ===
        "Escape"
      ) {
        setSearchOpen(false);

        inputRef.current?.blur();
      }
    }

    document.addEventListener(
      "keydown",
      handleKeyboard
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyboard
      );
    };
  }, []);

  // ----------------------------------------------------------
  // NAVIGATE TO RESULT
  // ----------------------------------------------------------

  function openSearchResult(
    item
  ) {
    setSearchQuery("");
    setSearchOpen(false);
    setSelectedIndex(0);

    navigate(item.route);
  }

  // ----------------------------------------------------------
  // KEYBOARD NAVIGATION
  // ----------------------------------------------------------

  function handleSearchKeyDown(
    event
  ) {
    if (
      event.key ===
      "ArrowDown"
    ) {
      event.preventDefault();

      if (
        searchResults.length ===
        0
      ) {
        return;
      }

      setSelectedIndex(
        (previous) =>
          Math.min(
            previous + 1,
            searchResults.length -
              1
          )
      );
    }

    if (
      event.key ===
      "ArrowUp"
    ) {
      event.preventDefault();

      if (
        searchResults.length ===
        0
      ) {
        return;
      }

      setSelectedIndex(
        (previous) =>
          Math.max(
            previous - 1,
            0
          )
      );
    }

    if (
      event.key ===
      "Enter"
    ) {
      event.preventDefault();

      if (
        searchResults.length >
        0
      ) {
        openSearchResult(
          searchResults[
            selectedIndex
          ]
        );
      }
    }

    if (
      event.key ===
      "Escape"
    ) {
      setSearchOpen(false);
    }
  }

  // ----------------------------------------------------------
  // CLEAR SEARCH
  // ----------------------------------------------------------

  function clearSearch() {
    setSearchQuery("");
    setSearchOpen(false);

    inputRef.current?.focus();
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -20,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.5,
      }}
      className="relative mb-10"
    >

      {/* ====================================================
          HEADER CONTENT
      ==================================================== */}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">

        {/* ==================================================
            LEFT
        ================================================== */}

        <div>

          <h1 className="text-4xl font-black text-slate-900 dark:text-white">

            Welcome back,

            <span className="ml-2 bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
              {fullName}
            </span>

            👋

          </h1>

          <p className="mt-3 text-lg text-slate-500 dark:text-slate-400">
            Let's improve your admission chances today.
          </p>

        </div>

        {/* ==================================================
            RIGHT
        ================================================== */}

        <div className="flex flex-wrap items-center gap-4">

          {/* =================================================
              SEARCH
          ================================================= */}

          <div
            ref={searchRef}
            className="relative"
          >

            <div
              className={`flex items-center gap-3 rounded-2xl border bg-white px-5 py-3 shadow-sm transition-all dark:bg-slate-900 ${
                searchOpen
                  ? "border-blue-400 ring-4 ring-blue-500/10 dark:border-blue-600"
                  : "border-slate-200 dark:border-slate-700"
              }`}
            >

              <Search
                size={18}
                className={
                  searchOpen
                    ? "text-blue-500"
                    : "text-slate-400"
                }
              />

              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onFocus={() =>
                  setSearchOpen(true)
                }
                onChange={(event) => {
                  setSearchQuery(
                    event.target.value
                  );

                  setSearchOpen(
                    true
                  );
                }}
                onKeyDown={
                  handleSearchKeyDown
                }
                placeholder="Search..."
                autoComplete="off"
                className="w-52 bg-transparent text-sm outline-none placeholder:text-slate-400 dark:text-white"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={
                    clearSearch
                  }
                  className="flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X size={13} />
                </button>
              )}

              <kbd className="hidden rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[9px] font-bold text-slate-400 sm:block dark:border-slate-700 dark:bg-slate-800">
                /
              </kbd>

            </div>

            {/* =================================================
                SEARCH DROPDOWN
            ================================================= */}

            <AnimatePresence>
              {searchOpen &&
                searchQuery.trim() && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: -5,
                      scale: 0.98,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      y: -5,
                      scale: 0.98,
                    }}
                    transition={{
                      duration: 0.15,
                    }}
                    className="absolute right-0 top-[calc(100%+10px)] z-[100] w-[360px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
                  >

                    {/* Results header */}

                    {searchResults.length >
                      0 && (
                      <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">

                        <div className="flex items-center justify-between">

                          <div className="flex items-center gap-2">

                            <Sparkles
                              size={14}
                              className="text-blue-500"
                            />

                            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                              Mentor tools
                            </span>

                          </div>

                          <span className="text-[10px] font-semibold text-slate-400">
                            {
                              searchResults.length
                            }{" "}
                            result
                            {searchResults.length !==
                            1
                              ? "s"
                              : ""}
                          </span>

                        </div>

                      </div>
                    )}

                    {/* Results */}

                    {searchResults.length >
                    0 ? (
                      <div className="max-h-[430px] overflow-y-auto p-2">

                        {searchResults.map(
                          (
                            item,
                            index
                          ) => {
                            const Icon =
                              item.icon;

                            const selected =
                              index ===
                              selectedIndex;

                            return (
                              <button
                                key={
                                  item.title
                                }
                                type="button"
                                onMouseEnter={() =>
                                  setSelectedIndex(
                                    index
                                  )
                                }
                                onClick={() =>
                                  openSearchResult(
                                    item
                                  )
                                }
                                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                                  selected
                                    ? "bg-blue-50 dark:bg-blue-950/30"
                                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                                }`}
                              >

                                {/* Icon */}

                                <div
                                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition ${
                                    selected
                                      ? "bg-blue-600 text-white"
                                      : "bg-slate-100 text-blue-600 dark:bg-slate-800 dark:text-blue-400"
                                  }`}
                                >
                                  <Icon size={18} />
                                </div>

                                {/* Text */}

                                <div className="min-w-0 flex-1">

                                  <div className="flex items-center justify-between gap-2">

                                    <p
                                      className={`truncate text-sm font-black ${
                                        selected
                                          ? "text-blue-700 dark:text-blue-400"
                                          : "text-slate-800 dark:text-white"
                                      }`}
                                    >
                                      {
                                        item.title
                                      }
                                    </p>

                                    <span className="flex-shrink-0 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                      {
                                        item.category
                                      }
                                    </span>

                                  </div>

                                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                                    {
                                      item.description
                                    }
                                  </p>

                                </div>

                                <span
                                  className={`text-lg ${
                                    selected
                                      ? "text-blue-500"
                                      : "text-slate-300"
                                  }`}
                                >
                                  →
                                </span>

                              </button>
                            );
                          }
                        )}

                      </div>
                    ) : (

                      /* =================================================
                         NO RESULTS
                      ================================================= */

                      <div className="px-6 py-8 text-center">

                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">

                          <Search
                            size={21}
                            className="text-slate-400"
                          />

                        </div>

                        <p className="mt-4 text-sm font-black text-slate-700 dark:text-slate-200">
                          No tools found
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          Try searching for resume,
                          essay, university,
                          scholarship, interview,
                          or profile.
                        </p>

                      </div>
                    )}

                    {/* Keyboard hint */}

                    {searchResults.length >
                      0 && (
                      <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950">

                        <div className="flex items-center gap-3 text-[9px] font-semibold text-slate-400">

                          <span>
                            ↑↓ Navigate
                          </span>

                          <span>
                            ↵ Open
                          </span>

                          <span>
                            Esc Close
                          </span>

                        </div>

                      </div>
                    )}

                  </motion.div>
                )}
            </AnimatePresence>

          </div>

          {/* =================================================
              NOTIFICATIONS
          ================================================= */}

          <motion.div
            whileHover={{
              scale: 1.08,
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
                bg-white
                shadow-sm
                transition
                hover:shadow-lg
                dark:border-slate-700
                dark:bg-slate-900
              "
              aria-label={
                hasUnreadNotifications
                  ? `${unreadCount} unread notifications`
                  : "Notifications"
              }
            >

              <Bell size={20} />

              {/* ==================================================
                  REAL-TIME UNREAD BADGE
              ================================================== */}

              {hasUnreadNotifications && (
                <span
                  className="
                    absolute
                    right-3
                    top-3
                    h-2.5
                    w-2.5
                    rounded-full
                    bg-red-500
                  "
                />
              )}

            </Link>

          </motion.div>

          {/* =================================================
              SETTINGS
          ================================================= */}

          <motion.div
            whileHover={{
              scale: 1.08,
            }}
          >

            <Link
              to="/settings"
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              <Settings size={20} />
            </Link>

          </motion.div>

          {/* =================================================
              PROFILE
          ================================================= */}

          <motion.div
            whileHover={{
              scale: 1.03,
            }}
          >

            <Link
              to="/profile"
              className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3 font-semibold text-white shadow-xl"
            >

              <UserCircle2
                size={22}
              />

              Profile

            </Link>

          </motion.div>

        </div>

      </div>

    </motion.div>
  );
}