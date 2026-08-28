import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import {
  ArrowUp,
  Bot,
  Brain,
  Check,
  ChevronRight,
  Clock3,
  Copy,
  GraduationCap,
  History,
  Lightbulb,
  MessageCircle,
  Mic,
  MoreHorizontal,
  PanelLeft,
  Plus,
  Search,
  Sparkles,
  Star,
  Target,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  Volume2,
  X,
  Zap,
} from "lucide-react";

import { auth } from "../firebase";

import { getProfile } from "../services/profileService";

import {
  saveMessage,
  getChatHistory,
} from "../services/chatService";

import API_BASE_URL from "../config";

// ============================================================
// QUICK / MENTOR TOOLS
// ============================================================

const quickPrompts = [
  {
    icon: GraduationCap,
    title: "Improve my profile",
    description:
      "Find the biggest opportunities in my application.",
    keywords:
      "profile academic grades gpa sat activities application improve",
    prompt:
      "How can I improve my college admission profile?",
  },

  {
    icon: Target,
    title: "Find universities",
    description:
      "Discover universities that match my profile.",
    keywords:
      "universities colleges schools target reach safety dream college",
    prompt:
      "Suggest universities that match my profile.",
  },

  {
    icon: Star,
    title: "Find scholarships",
    description:
      "Build a stronger financial-aid strategy.",
    keywords:
      "scholarships financial aid funding full ride money tuition",
    prompt:
      "How can I maximize my chances of getting a full scholarship?",
  },

  {
    icon: Zap,
    title: "Improve extracurriculars",
    description:
      "Strengthen my activities and impact.",
    keywords:
      "extracurriculars activities leadership volunteering awards impact",
    prompt:
      "Review my extracurricular profile and tell me what I should improve.",
  },

  {
    icon: Target,
    title: "Build my roadmap",
    description:
      "Create a personalized admissions plan.",
    keywords:
      "roadmap plan timeline strategy application planning class 11 class 12",
    prompt:
      "Create a personalized college admission roadmap for me.",
  },

  {
    icon: MessageCircle,
    title: "Improve my essays",
    description:
      "Make your application writing more compelling.",
    keywords:
      "essay common app personal statement writing supplemental essays",
    prompt:
      "How can I make my college essays more compelling?",
  },

  {
    icon: Mic,
    title: "Prepare for interviews",
    description:
      "Practice for university admissions interviews.",
    keywords:
      "interview mock interview speaking questions preparation",
    prompt:
      "How should I prepare for a university admissions interview?",
  },

  {
    icon: Brain,
    title: "Assess my chances",
    description:
      "Get an honest assessment of your current profile.",
    keywords:
      "chances admission probability acceptance odds chances harvard mit",
    prompt:
      "Give me an honest assessment of my current admission profile.",
  },
];

// ============================================================
// INITIAL MESSAGE
// ============================================================

const INITIAL_MESSAGE = {
  sender: "AI",
  text:
    "👋 Hello! I'm your EduBridgeAI Admission Mentor.\n\n" +
    "I can use your academic profile to give you personalized guidance on universities, scholarships, essays, extracurriculars, interviews, standardized tests, financial aid, and your overall admission strategy.\n\n" +
    "What would you like to work on today?",
};

// ============================================================
// AI PREFERENCES
// ============================================================

const AI_SETTINGS_STORAGE_PREFIX = "edubridge_ai_preferences";

function getAISettingsStorageKey() {
  return auth.currentUser
    ? `${AI_SETTINGS_STORAGE_PREFIX}_${auth.currentUser.uid}`
    : `${AI_SETTINGS_STORAGE_PREFIX}_guest`;
}

const DEFAULT_AI_SETTINGS = {
  model: "Gemini 2.5 Flash",
  responseLength: "Balanced",
  creativity: "Medium",
  autoSave: true,
};

function getAISettings() {
  try {
    const stored = localStorage.getItem(getAISettingsStorageKey());

    if (!stored) {
      return DEFAULT_AI_SETTINGS;
    }

    const parsed = JSON.parse(stored);

    return {
      ...DEFAULT_AI_SETTINGS,
      ...(parsed && typeof parsed === "object" ? parsed : {}),
    };
  } catch (error) {
    console.error("Failed to load AI preferences:", error);
    return DEFAULT_AI_SETTINGS;
  }
}

function buildPreferenceInstruction(settings) {
  const responseInstructions = {
    Short: "Keep the answer concise and focus only on the most important points.",
    Balanced: "Give a balanced answer with enough explanation and actionable detail, without unnecessary length.",
    Detailed: "Give a detailed, comprehensive answer with clear explanations, examples, and actionable recommendations.",
  };

  const creativityInstructions = {
    Low: "Use a conservative, precise, factual style. Avoid unnecessary speculation or unusual ideas.",
    Medium: "Use a natural, thoughtful style with some creative ideas when useful, while staying realistic.",
    High: "Be more creative and exploratory with ideas and examples, while remaining accurate, realistic, and appropriate for admissions guidance.",
  };

  return `
AI RESPONSE PREFERENCES:
- Selected AI model: ${settings.model}
- Response length: ${settings.responseLength}
- Creativity: ${settings.creativity}

Apply these preferences to your response. ${
    responseInstructions[settings.responseLength] || responseInstructions.Balanced
  } ${
    creativityInstructions[settings.creativity] || creativityInstructions.Medium
  }
`;
}

// ============================================================
// ANIMATION CONFIG
// ============================================================

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 12,
  },

  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: "easeOut",
    },
  },
};

const stagger = {
  hidden: {},

  visible: {
    transition: {
      staggerChildren: 0.055,
    },
  },
};

// ============================================================
// HELPERS
// ============================================================

function calculateReadiness(profile) {
  if (!profile) {
    return 0;
  }

  let score = 0;

  const checks = [
    Boolean(profile.fullName),
    Boolean(profile.major),
    Boolean(profile.dreamUniversity),
    Boolean(profile.currentClass),
    Boolean(profile.sat),
    Boolean(profile.gpa || profile.percentage),
    Boolean(profile.extracurriculars),
    Boolean(profile.country),
  ];

  checks.forEach((item) => {
    if (item) {
      score += 12.5;
    }
  });

  return Math.min(100, Math.round(score));
}

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ============================================================
// COMPONENT
// ============================================================

export default function Chat() {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(false);

  const [typing, setTyping] = useState(false);

  const [messages, setMessages] = useState([
    INITIAL_MESSAGE,
  ]);

  const [copiedIndex, setCopiedIndex] = useState(null);

  const [speakingIndex, setSpeakingIndex] = useState(null);

  const [feedback, setFeedback] = useState({});

  const [showPrompts, setShowPrompts] = useState(true);

  const [profileLoading, setProfileLoading] =
    useState(true);

  // ==========================================================
  // SEARCH STATE
  // ==========================================================

  const [searchQuery, setSearchQuery] = useState("");

  const [searchFocused, setSearchFocused] =
    useState(false);

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [showProfilePanel, setShowProfilePanel] =
    useState(true);

  const [showMobileProfile, setShowMobileProfile] =
    useState(false);

  const [showMenu, setShowMenu] = useState(false);

  const [messageTimes, setMessageTimes] = useState({});

  // ----------------------------------------------------------
  // WORKSPACE STATE
  // ----------------------------------------------------------
  const [workspaceMode, setWorkspaceMode] = useState("mentor");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [savedInsights, setSavedInsights] = useState([]);

  // ----------------------------------------------------------
  // VOICE INPUT STATE
  // ----------------------------------------------------------
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);

  // ----------------------------------------------------------
  // AI PREFERENCES
  // ----------------------------------------------------------
  const [aiSettings, setAISettings] = useState(DEFAULT_AI_SETTINGS);

  // ----------------------------------------------------------
  // REFS
  // ----------------------------------------------------------

  const messagesEndRef = useRef(null);

  const recognitionRef = useRef(null);

  const inputRef = useRef(null);

  const searchInputRef = useRef(null);

  const searchContainerRef = useRef(null);

  const mountedRef = useRef(true);

  // ----------------------------------------------------------
  // DERIVED DATA
  // ----------------------------------------------------------

  const userMessageCount = messages.filter(
    (msg) => msg.sender === "You"
  ).length;

  const aiMessageCount = messages.filter(
    (msg) => msg.sender === "AI"
  ).length;

  const visibleMessages = useMemo(() => {
    if (workspaceMode === "saved") {
      return savedInsights.map((item) => ({ sender: "AI", text: item.text }));
    }
    return messages;
  }, [workspaceMode, savedInsights, messages]);

  const workspaceTitle =
    workspaceMode === "history" ? "Conversation history" :
    workspaceMode === "saved" ? "Saved insights" :
    "Your AI Admission Mentor";

  const workspaceDescription =
    workspaceMode === "history" ? "Review your previous conversations with EduBridgeAI." :
    workspaceMode === "saved" ? "Keep the AI recommendations you want to revisit later." :
    "Your personalized AI mentor for the college admission journey.";

  const readinessScore = useMemo(
    () => calculateReadiness(profile),
    [profile]
  );

  // ==========================================================
  // QUICK PROMPT FILTER
  // ==========================================================

  const filteredPrompts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return quickPrompts;
    }

    return quickPrompts.filter((item) => {
      const searchableText = `
        ${item.title}
        ${item.description}
        ${item.keywords}
        ${item.prompt}
      `.toLowerCase();

      return searchableText.includes(query);
    });
  }, [searchQuery]);

  // ==========================================================
  // LOAD + SYNC AI PREFERENCES
  // ==========================================================

  useEffect(() => {
    function loadPreferences() {
      setAISettings(getAISettings());
    }

    loadPreferences();

    function handlePreferencesChanged() {
      loadPreferences();
    }

    window.addEventListener("storage", handlePreferencesChanged);
    window.addEventListener("edubridge-ai-settings-changed", handlePreferencesChanged);

    return () => {
      window.removeEventListener("storage", handlePreferencesChanged);
      window.removeEventListener("edubridge-ai-settings-changed", handlePreferencesChanged);
    };
  }, []);

  // ----------------------------------------------------------
  // INITIALIZATION
  // ----------------------------------------------------------

  useEffect(() => {
    mountedRef.current = true;

    initializeChat();

    return () => {
      mountedRef.current = false;

      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      };
    };
  }, []);

  // ==========================================================
  // VOICE INPUT SETUP
  // ==========================================================

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return undefined;
    }

    setVoiceSupported(true);

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      if (mountedRef.current) {
        setIsListening(true);
      }
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript.trim() && mountedRef.current) {
        setMessage((previous) => {
          const separator = previous.trim() ? " " : "";
          return `${previous}${separator}${finalTranscript.trim()}`.slice(0, 2000);
        });
      }
    };

    recognition.onerror = (event) => {
      console.error("Voice input error:", event.error);
      if (mountedRef.current) {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      if (mountedRef.current) {
        setIsListening(false);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (error) {
        // Recognition may already be stopped.
      }

      recognitionRef.current = null;
    };
  }, []);

  // ==========================================================
  // VOICE INPUT TOGGLE
  // ==========================================================

  function toggleVoiceInput() {
    if (!voiceSupported) {
      window.alert(
        "Voice input is not supported by this browser. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    if (loading || workspaceMode !== "mentor") {
      return;
    }

    const recognition = recognitionRef.current;

    if (!recognition) {
      return;
    }

    if (isListening) {
      try {
        recognition.stop();
      } catch (error) {
        console.error("Failed to stop voice input:", error);
      }
      setIsListening(false);
      return;
    }

    try {
      recognition.start();
    } catch (error) {
      // Chrome can throw if start() is called while recognition is
      // already starting. Keeping the existing state is safest.
      console.error("Failed to start voice input:", error);
    }
  }

  // ==========================================================
  // GLOBAL KEYBOARD SHORTCUTS
  // ==========================================================

  useEffect(() => {
    function handleGlobalKeyDown(event) {
      // "/" focuses mentor search
      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const target = event.target;

        const isTyping =
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement ||
          target?.isContentEditable;

        if (isTyping) {
          return;
        }

        event.preventDefault();

        searchInputRef.current?.focus();

        setSearchFocused(true);

        return;
      }

      // Escape closes search results
      if (event.key === "Escape") {
        if (searchFocused) {
          setSearchFocused(false);
          searchInputRef.current?.blur();
        }

        setShowMenu(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleGlobalKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleGlobalKeyDown
      );
    };
  }, [searchFocused]);

  // ==========================================================
  // CLOSE SEARCH WHEN CLICKING OUTSIDE
  // ==========================================================

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(
          event.target
        )
      ) {
        setSearchFocused(false);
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
  // AUTO SCROLL
  // ----------------------------------------------------------

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, typing]);

  // ----------------------------------------------------------
  // LOAD PROFILE
  // ----------------------------------------------------------

  async function loadProfile() {
    if (!auth.currentUser) {
      setProfileLoading(false);
      return;
    }

    try {
      const data = await getProfile(
        auth.currentUser.uid
      );

      if (mountedRef.current) {
        setProfile(data);
      }
    } catch (error) {
      console.error(
        "Failed to load profile:",
        error
      );
    } finally {
      if (mountedRef.current) {
        setProfileLoading(false);
      }
    }
  }

  // ----------------------------------------------------------
  // INITIALIZE CHAT
  // ----------------------------------------------------------

  async function initializeChat() {
    await loadProfile();
    loadSavedInsights();

    if (!auth.currentUser) {
      return;
    }

    try {
      const history = await getChatHistory(
        auth.currentUser.uid
      );

      if (
        mountedRef.current &&
        history &&
        history.length > 0
      ) {
        setMessages(
          history.map((msg) => ({
            sender: msg.sender,
            text: msg.text,
          }))
        );
      }
    } catch (error) {
      console.error(
        "Failed to load chat history:",
        error
      );
    }
  }

  // ----------------------------------------------------------
  // SAVED INSIGHTS
  // ----------------------------------------------------------
  function getSavedInsightsKey() {
    if (!auth.currentUser) return null;
    return `edubridge_saved_insights_${auth.currentUser.uid}`;
  }

  function loadSavedInsights() {
    try {
      const key = getSavedInsightsKey();
      if (!key) { setSavedInsights([]); return; }
      const stored = localStorage.getItem(key);
      const parsed = stored ? JSON.parse(stored) : [];
      setSavedInsights(Array.isArray(parsed) ? parsed : []);
    } catch (error) {
      console.error("Failed to load saved insights:", error);
      setSavedInsights([]);
    }
  }

  function isSavedInsight(text) {
    return savedInsights.some((item) => item.text === text);
  }

  function toggleSavedInsight(text) {
    const key = getSavedInsightsKey();
    if (!key || !text) return;

    setSavedInsights((previous) => {
      const alreadySaved = previous.some((item) => item.text === text);
      const next = alreadySaved
        ? previous.filter((item) => item.text !== text)
        : [...previous, { text, savedAt: new Date().toISOString() }];

      try { localStorage.setItem(key, JSON.stringify(next)); }
      catch (error) { console.error("Failed to save insight:", error); }
      return next;
    });
  }

  // ----------------------------------------------------------
  // WORKSPACE NAVIGATION
  // ----------------------------------------------------------
  async function openWorkspace(mode) {
    setWorkspaceMode(mode);
    setShowMenu(false);
    setSearchFocused(false);

    if (mode === "mentor") {
      setShowPrompts(messages.length <= 1);
      return;
    }

    if (mode === "saved") {
      loadSavedInsights();
      return;
    }

    if (mode === "history") {
      if (!auth.currentUser) return;
      setHistoryLoading(true);
      try {
        const history = await getChatHistory(auth.currentUser.uid);
        if (mountedRef.current) {
          setMessages(
            history?.length
              ? history.map((msg) => ({ sender: msg.sender, text: msg.text }))
              : [{ ...INITIAL_MESSAGE }]
          );
          setMessageTimes({});
          setShowPrompts(false);
        }
      } catch (error) {
        console.error("Failed to load conversation history:", error);
      } finally {
        if (mountedRef.current) setHistoryLoading(false);
      }
    }
  }

  function returnToMentor() {
    setWorkspaceMode("mentor");
    setShowPrompts(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  // ==========================================================
  // SEARCH ACTION
  // ==========================================================

  function handleSearchChange(event) {
    const value = event.target.value;

    setSearchQuery(value);

    setSearchFocused(true);
  }

  function handleSearchTool(tool) {
    if (loading) {
      return;
    }

    setSearchQuery("");

    setSearchFocused(false);

    searchInputRef.current?.blur();

    sendMessage(tool.prompt);
  }

  function clearSearch() {
    setSearchQuery("");

    setSearchFocused(false);

    searchInputRef.current?.blur();
  }

  // ----------------------------------------------------------
  // CLEAR CHAT
  // ----------------------------------------------------------

  function clearChat() {
    const confirmed = window.confirm(
      "Start a new conversation? Your current conversation will be cleared from this screen."
    );

    if (!confirmed) {
      return;
    }

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    setMessages([
      {
        ...INITIAL_MESSAGE,
      },
    ]);

    setMessage("");

    setCopiedIndex(null);

    setSpeakingIndex(null);

    setFeedback({});

    setMessageTimes({});

    setShowPrompts(true);

    setShowMenu(false);
    setWorkspaceMode("mentor");

    setSearchQuery("");

    setSearchFocused(false);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 150);
  }

  // ----------------------------------------------------------
  // SEND MESSAGE
  // ----------------------------------------------------------

  async function sendMessage(customPrompt = null) {
    const userMessage = (
      customPrompt ?? message
    ).trim();

    if (!userMessage || loading) {
      return;
    }

    const userMessageObject = {
      sender: "You",
      text: userMessage,
    };

    const historyForAI = [
      ...messages,
      userMessageObject,
    ].slice(-20);

    setLoading(true);

    setTyping(true);

    setShowPrompts(false);

    setMessages((previous) => [
      ...previous,
      userMessageObject,
    ]);

    setMessage("");

    setSearchQuery("");

    setSearchFocused(false);

    setMessageTimes((previous) => ({
      ...previous,
      [messages.length]: formatTime(),
    }));

    try {
      if (auth.currentUser && aiSettings.autoSave) {
        await saveMessage(
          auth.currentUser.uid,
          userMessageObject
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/chat`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            message: `${buildPreferenceInstruction(aiSettings)}\nCURRENT STUDENT MESSAGE:\n${userMessage}`,
            profile,
            history: historyForAI,
            aiSettings,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `AI server returned ${response.status}`
        );
      }

      const data = await response.json();

      if (!data.reply) {
        throw new Error(
          "AI returned an empty response."
        );
      }

      const aiMessage = {
        sender: "AI",
        text: data.reply,
      };

      if (!mountedRef.current) {
        return;
      }

      setTyping(false);

      setMessages((previous) => [
        ...previous,
        aiMessage,
      ]);

      setMessageTimes((previous) => ({
        ...previous,
        [messages.length + 1]: formatTime(),
      }));

      if (auth.currentUser && aiSettings.autoSave) {
        await saveMessage(
          auth.currentUser.uid,
          aiMessage
        );
      }
    } catch (error) {
      console.error(
        "AI Assistant error:",
        error
      );

      if (!mountedRef.current) {
        return;
      }

      setTyping(false);

      setMessages((previous) => [
        ...previous,
        {
          sender: "AI",
          text:
            "⚠️ I couldn't connect to the AI service right now. Please check that your backend is running and try again.",
        },
      ]);
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }

  // ----------------------------------------------------------
  // ENTER KEY
  // ----------------------------------------------------------

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      sendMessage();
    }
  }

  // ----------------------------------------------------------
  // COPY
  // ----------------------------------------------------------

  async function copyMessage(text, index) {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedIndex(index);

      setTimeout(() => {
        if (mountedRef.current) {
          setCopiedIndex(null);
        }
      }, 1800);
    } catch (error) {
      console.error(
        "Copy failed:",
        error
      );
    }
  }

  // ----------------------------------------------------------
  // SPEAK
  // ----------------------------------------------------------

  function speakMessage(text, index) {
    if (!window.speechSynthesis) {
      return;
    }

    if (speakingIndex === index) {
      window.speechSynthesis.cancel();

      setSpeakingIndex(null);

      return;
    }

    window.speechSynthesis.cancel();

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.lang = "en-US";

    utterance.rate = 0.95;

    utterance.pitch = 1;

    utterance.volume = 1;

    utterance.onstart = () => {
      if (mountedRef.current) {
        setSpeakingIndex(index);
      }
    };

    utterance.onend = () => {
      if (mountedRef.current) {
        setSpeakingIndex(null);
      }
    };

    utterance.onerror = () => {
      if (mountedRef.current) {
        setSpeakingIndex(null);
      }
    };

    window.speechSynthesis.speak(
      utterance
    );
  }

  // ----------------------------------------------------------
  // FEEDBACK
  // ----------------------------------------------------------

  function handleFeedback(index, type) {
    setFeedback((previous) => ({
      ...previous,

      [index]:
        previous[index] === type
          ? null
          : type,
    }));
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">

      {/* ======================================================
          TOP COMMAND BAR
      ====================================================== */}

      <div className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">

        <div className="flex h-16 items-center justify-between px-4 lg:px-6">

          {/* LEFT */}

          <div className="flex items-center gap-3">

            <button
              onClick={() =>
                setSidebarOpen(
                  (previous) => !previous
                )
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              title="Toggle mentor navigation"
            >
              <PanelLeft size={18} />
            </button>

            <div className="hidden sm:flex items-center gap-3">

              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20">
                <Sparkles
                  size={18}
                  className="text-white"
                />
              </div>

              <div>

                <p className="text-sm font-black tracking-tight">
                  AI Admission Mentor
                </p>

                <div className="flex items-center gap-1.5">

                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                  <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Online
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* RIGHT COMMANDS */}

          <div className="flex items-center gap-2">

            {/* =================================================
                FUNCTIONAL MENTOR SEARCH
            ================================================= */}

            <div
              ref={searchContainerRef}
              className="relative hidden md:block"
            >

              <div
                className={`flex h-10 w-[260px] items-center gap-2 rounded-xl border px-3 transition-all ${
                  searchFocused
                    ? "border-blue-400 bg-white dark:bg-slate-900 ring-4 ring-blue-500/10"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                }`}
              >

                <Search
                  size={15}
                  className={
                    searchFocused
                      ? "text-blue-500"
                      : "text-slate-400"
                  }
                />

                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={() =>
                    setSearchFocused(true)
                  }
                  placeholder="Search mentor tools"
                  className="min-w-0 flex-1 bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 placeholder:text-slate-400 outline-none"
                />

                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600"
                    title="Clear search"
                  >
                    <X size={12} />
                  </button>
                )}

                {!searchQuery && (
                  <kbd className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 text-[9px] text-slate-400">
                    /
                  </kbd>
                )}

              </div>

              {/* SEARCH DROPDOWN */}

              <AnimatePresence>

                {searchFocused && (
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
                    className="absolute right-0 top-12 z-50 w-[340px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
                  >

                    <div className="border-b border-slate-100 dark:border-slate-800 px-4 py-3">

                      <div className="flex items-center justify-between">

                        <div>

                          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                            Mentor tools
                          </p>

                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Choose an action to start.
                          </p>

                        </div>

                        <span className="rounded-full bg-blue-50 dark:bg-blue-950/30 px-2 py-1 text-[9px] font-bold text-blue-600 dark:text-blue-400">
                          {filteredPrompts.length} available
                        </span>

                      </div>

                    </div>

                    <div className="max-h-[360px] overflow-y-auto p-2">

                      {filteredPrompts.length > 0 ? (

                        filteredPrompts.map((tool) => {

                          const Icon = tool.icon;

                          return (
                            <button
                              key={tool.title}
                              onClick={() =>
                                handleSearchTool(
                                  tool
                                )
                              }
                              disabled={loading}
                              className="group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left hover:bg-blue-50 dark:hover:bg-blue-950/20 transition disabled:opacity-50"
                            >

                              <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition">

                                <Icon size={17} />

                              </div>

                              <div className="min-w-0 flex-1">

                                <p className="text-xs font-black text-slate-800 dark:text-white">
                                  {tool.title}
                                </p>

                                <p className="mt-0.5 truncate text-[10px] leading-4 text-slate-400">
                                  {tool.description}
                                </p>

                              </div>

                              <ChevronRight
                                size={14}
                                className="flex-shrink-0 text-slate-300 group-hover:text-blue-500"
                              />

                            </button>
                          );
                        })

                      ) : (

                        <div className="px-4 py-8 text-center">

                          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">

                            <Search size={18} />

                          </div>

                          <p className="mt-3 text-xs font-bold text-slate-700 dark:text-slate-200">
                            No mentor tools found
                          </p>

                          <p className="mt-1 text-[10px] text-slate-400">
                            Try searching for essays,
                            scholarships, universities,
                            SAT, or interviews.
                          </p>

                        </div>

                      )}

                    </div>

                  </motion.div>
                )}

              </AnimatePresence>

            </div>

            {/* MOBILE PROFILE */}

            <button
              onClick={() =>
                setShowMobileProfile(true)
              }
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-300"
              title="Open admission context"
            >
              <User size={17} />
            </button>

            {/* NEW CONVERSATION */}

            <button
              onClick={clearChat}
              className="hidden sm:flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-600/20 hover:-translate-y-0.5 transition"
            >
              <Plus size={15} />
              New conversation
            </button>

            {/* MENU */}

            <button
              onClick={() =>
                setShowMenu(
                  (previous) => !previous
                )
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-300"
              title="More options"
            >
              <MoreHorizontal size={18} />
            </button>

          </div>

        </div>

      </div>

      {/* ======================================================
          MAIN WORKSPACE
      ====================================================== */}

      <div className="flex min-h-[calc(100vh-64px)]">

        {/* ====================================================
            LEFT MENTOR NAVIGATION
        ==================================================== */}

        <AnimatePresence initial={false}>

          {sidebarOpen && (

            <motion.aside
              initial={{
                width: 0,
                opacity: 0,
              }}
              animate={{
                width: 250,
                opacity: 1,
              }}
              exit={{
                width: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.25,
              }}
              className="hidden lg:block flex-shrink-0 overflow-hidden border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
            >

              <div className="w-[250px] p-4">

                {/* NEW CHAT */}

                <button
                  onClick={clearChat}
                  className="w-full flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm font-bold hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/20 transition"
                >

                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Plus size={16} />
                  </div>

                  <span>
                    New conversation
                  </span>

                </button>

                {/* WORKSPACE */}

                <div className="mt-5">

                  <div className="flex items-center justify-between px-2 mb-2">

                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                      Workspace
                    </span>

                  </div>

                  <div className="space-y-1">

                    <button
                      onClick={() => openWorkspace("mentor")}
                      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${workspaceMode === "mentor" ? "bg-blue-50 dark:bg-blue-950/30 font-bold text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"}`}
                    >
                      <MessageCircle size={16} />
                      Mentor
                    </button>

                    <button
                      onClick={() => openWorkspace("history")}
                      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${workspaceMode === "history" ? "bg-blue-50 dark:bg-blue-950/30 font-bold text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"}`}
                    >
                      <History size={16} />
                      Conversation history
                    </button>

                    <button
                      onClick={() => openWorkspace("saved")}
                      className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${workspaceMode === "saved" ? "bg-blue-50 dark:bg-blue-950/30 font-bold text-blue-700 dark:text-blue-400" : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"}`}
                    >
                      <Star size={16} />
                      Saved insights
                      {savedInsights.length > 0 && (
                        <span className="ml-auto rounded-full bg-blue-100 dark:bg-blue-900/40 px-1.5 py-0.5 text-[9px] font-black text-blue-600 dark:text-blue-300">
                          {savedInsights.length}
                        </span>
                      )}
                    </button>

                  </div>

                </div>

                {/* AI CAPABILITIES */}

                <div className="mt-7">

                  <div className="flex items-center justify-between px-2 mb-2">

                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                      AI capabilities
                    </span>

                  </div>

                  <div className="space-y-1">

                    {[
                      {
                        icon: GraduationCap,
                        label: "Admissions",
                      },
                      {
                        icon: Target,
                        label: "Universities",
                      },
                      {
                        icon: Star,
                        label: "Scholarships",
                      },
                      {
                        icon: MessageCircle,
                        label: "Essays",
                      },
                      {
                        icon: Mic,
                        label: "Interviews",
                      },
                    ].map((item) => {

                      const Icon = item.icon;

                      return (
                        <button
                          key={item.label}
                          onClick={() =>
                            sendMessage(
                              `Help me with ${item.label.toLowerCase()} for my college admissions.`
                            )
                          }
                          disabled={loading}
                          className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-blue-600 dark:hover:text-blue-400 transition disabled:opacity-50"
                        >

                          <Icon size={16} />

                          {item.label}

                        </button>
                      );

                    })}

                  </div>

                </div>

                {/* PROFILE MINI CARD */}

                <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white">
                      <User size={16} />
                    </div>

                    <div className="min-w-0">

                      <p className="truncate text-xs font-bold">
                        {profile?.fullName ||
                          "Your profile"}
                      </p>

                      <p className="text-[10px] text-slate-400">
                        {profile?.major ||
                          "Complete your profile"}
                      </p>

                    </div>

                  </div>

                  <div className="mt-4">

                    <div className="flex items-center justify-between text-[10px] font-bold">

                      <span className="text-slate-400">
                        Profile readiness
                      </span>

                      <span className="text-blue-600 dark:text-blue-400">
                        {readinessScore}%
                      </span>

                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">

                      <motion.div
                        initial={{
                          width: 0,
                        }}
                        animate={{
                          width: `${readinessScore}%`,
                        }}
                        transition={{
                          duration: 0.8,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                      />

                    </div>

                  </div>

                </div>

              </div>

            </motion.aside>

          )}

        </AnimatePresence>

        {/* ====================================================
            CENTER CONTENT
        ==================================================== */}

        <main className="min-w-0 flex-1">

          <div className="mx-auto max-w-[1050px] px-4 py-5 sm:px-6 lg:px-8">

            {/* ==================================================
                HERO
            ================================================== */}

            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="relative overflow-hidden rounded-[2rem] border border-blue-200/50 dark:border-blue-900/50 bg-gradient-to-br from-slate-950 via-blue-950 to-violet-950 p-6 sm:p-8 shadow-2xl"
            >

              <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

              <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />

              <div className="absolute right-1/3 top-10 h-24 w-24 rounded-full bg-cyan-400/10 blur-2xl" />

              <div className="relative">

                <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex items-start gap-4">

                    <div className="relative flex-shrink-0">

                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-xl shadow-blue-500/30">
                        <Bot size={32} />
                      </div>

                      <span className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-slate-950 bg-emerald-500" />

                    </div>

                    <div>

                      <div className="flex flex-wrap items-center gap-2">

                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                          AI online
                        </span>

                        <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-[10px] font-bold text-blue-200">
                          Personalized
                        </span>

                      </div>

                      <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                        {workspaceTitle}
                      </h1>

                      <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/70 sm:text-base">
                        {workspaceDescription}
                      </p>

                    </div>

                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:min-w-[220px]">

                    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200/60">
                        Messages
                      </p>

                      <p className="mt-1 text-xl font-black text-white">
                        {userMessageCount}
                      </p>

                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200/60">
                        Readiness
                      </p>

                      <p className="mt-1 text-xl font-black text-white">
                        {readinessScore}%
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </motion.div>

            {/* ==================================================
                PERSONALIZED CONTEXT
            ================================================== */}

            {profile && (

              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm"
              >

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
                      <Brain size={19} />
                    </div>

                    <div>

                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        AI context active
                      </p>

                      <p className="text-sm font-bold">
                        Mentor is using your profile
                      </p>

                    </div>

                  </div>

                  <div className="flex flex-wrap gap-2">

                    {[
                      profile.major &&
                        `Major: ${profile.major}`,

                      profile.dreamUniversity &&
                        `Target: ${profile.dreamUniversity}`,

                      profile.sat &&
                        `SAT: ${profile.sat}`,
                    ]
                      .filter(Boolean)
                      .map((item) => (
                        <span
                          key={item}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-300"
                        >
                          {item}
                        </span>
                      ))}

                  </div>

                </div>

              </motion.div>

            )}

            {/* ==================================================
                QUICK ACTIONS
            ================================================== */}

            {workspaceMode === "mentor" && showPrompts && (

              <motion.section
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="mt-5"
              >

                <div className="mb-4 flex items-end justify-between">

                  <div>

                    <div className="flex items-center gap-2">

                      <Sparkles
                        size={18}
                        className="text-blue-500"
                      />

                      <h2 className="text-lg font-black">
                        Start with an AI action
                      </h2>

                    </div>

                    <p className="mt-1 text-xs text-slate-400">
                      Choose a goal or ask your mentor anything.
                    </p>

                  </div>

                  <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {quickPrompts.length} tools
                  </span>

                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                  {quickPrompts.map((item) => {

                    const Icon = item.icon;

                    return (

                      <motion.button
                        key={item.title}
                        variants={fadeUp}
                        onClick={() =>
                          sendMessage(item.prompt)
                        }
                        disabled={loading}
                        whileHover={{
                          y: -3,
                        }}
                        whileTap={{
                          scale: 0.98,
                        }}
                        className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left shadow-sm hover:border-blue-300 dark:hover:border-blue-800 hover:shadow-xl hover:shadow-blue-500/5 transition disabled:opacity-50"
                      >

                        <div className="flex items-center justify-between">

                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition">

                            <Icon size={19} />

                          </div>

                          <ChevronRight
                            size={16}
                            className="text-slate-300 group-hover:text-blue-500 transition"
                          />

                        </div>

                        <p className="mt-4 text-sm font-black">
                          {item.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          {item.description}
                        </p>

                      </motion.button>

                    );
                  })}

                </div>

              </motion.section>

            )}

            {workspaceMode !== "mentor" && (
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="mt-5 flex flex-col gap-3 rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-blue-50 dark:bg-blue-950/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  {workspaceMode === "history" ? <History size={18} className="text-blue-600" /> : <Star size={18} className="text-amber-500" />}
                  <div>
                    <p className="text-xs font-black text-slate-800 dark:text-white">{workspaceTitle}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{workspaceDescription}</p>
                  </div>
                </div>
                <button onClick={returnToMentor} className="rounded-xl bg-blue-600 px-3 py-2 text-[10px] font-bold text-white hover:bg-blue-700 transition">Back to Mentor</button>
              </motion.div>
            )}

            {/* ==================================================
                CHAT WINDOW
            ================================================== */}

            <section className="mt-5 overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">

              {/* CHAT HEADER */}

              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-4 sm:px-6">

                <div className="flex items-center gap-3">

                  <div className="relative">

                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-lg">
                      <Bot size={21} />
                    </div>

                    <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500" />

                  </div>

                  <div>

                    <div className="flex items-center gap-2">

                      <h2 className="text-sm font-black">
                        EduBridgeAI Mentor
                      </h2>

                      <span className="hidden sm:inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Live
                      </span>
                      <span className="hidden md:inline-flex rounded-full bg-blue-50 dark:bg-blue-950/30 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {aiSettings.responseLength} • {aiSettings.creativity}
                      </span>

                    </div>

                    <div className="mt-0.5 flex items-center gap-1.5">

                      <Clock3
                        size={11}
                        className="text-slate-400"
                      />

                      <span className="text-[10px] text-slate-400">
                        {aiMessageCount} AI responses
                      </span>

                    </div>

                  </div>

                </div>

                <div className="flex items-center gap-1">

                  <button
                    onClick={() =>
                      setShowProfilePanel(
                        (previous) => !previous
                      )
                    }
                    className="hidden xl:flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-500 transition"
                    title="Toggle profile intelligence"
                  >
                    <User size={16} />
                  </button>

                  <button
                    onClick={clearChat}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Trash2 size={14} />

                    <span className="hidden sm:inline">
                      New chat
                    </span>
                  </button>

                </div>

              </div>

              {/* =================================================
                  MESSAGES
              ================================================= */}

              <div className="h-[600px] overflow-y-auto bg-slate-50/80 dark:bg-slate-950/70 px-4 py-6 sm:px-6">

                <div className="mx-auto max-w-4xl space-y-7">

                  {historyLoading ? (
                    <div className="flex min-h-[360px] items-center justify-center">
                      <div className="text-center">
                        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
                        <p className="mt-3 text-xs font-bold text-slate-500">Loading conversation history...</p>
                      </div>
                    </div>
                  ) : workspaceMode === "saved" && visibleMessages.length === 0 ? (
                    <div className="flex min-h-[360px] items-center justify-center">
                      <div className="max-w-sm text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/30 text-amber-500"><Star size={24} /></div>
                        <h3 className="mt-4 text-base font-black">No saved insights yet</h3>
                        <p className="mt-2 text-xs leading-5 text-slate-400">When the mentor gives you advice you want to remember, click Save under the AI response.</p>
                        <button onClick={returnToMentor} className="mt-5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition">Return to Mentor</button>
                      </div>
                    </div>
                  ) : (
                  visibleMessages.map((msg, index) => {

                    const isUser =
                      msg.sender === "You";

                    const isAI =
                      msg.sender === "AI";

                    return (

                      <motion.div
                        key={index}
                        initial={{
                          opacity: 0,
                          y: 10,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        transition={{
                          duration: 0.3,
                        }}
                        className={`flex ${
                          isUser
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >

                        <div
                          className={`flex max-w-[94%] gap-3 sm:max-w-[84%] ${
                            isUser
                              ? "flex-row-reverse"
                              : ""
                          }`}
                        >

                          {/* AVATAR */}

                          <div className="flex-shrink-0">

                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md ${
                                isUser
                                  ? "bg-gradient-to-br from-blue-500 to-violet-600"
                                  : "bg-gradient-to-br from-emerald-500 to-teal-600"
                              }`}
                            >
                              {isUser ? (
                                <User size={16} />
                              ) : (
                                <Bot size={17} />
                              )}
                            </div>

                          </div>

                          {/* MESSAGE BODY */}

                          <div className="min-w-0">

                            <div
                              className={`mb-1.5 flex items-center gap-2 ${
                                isUser
                                  ? "justify-end"
                                  : ""
                              }`}
                            >

                              <span
                                className={`text-[10px] font-black uppercase tracking-wider ${
                                  isUser
                                    ? "text-blue-600 dark:text-blue-400"
                                    : "text-emerald-600 dark:text-emerald-400"
                                }`}
                              >
                                {isUser
                                  ? "You"
                                  : "EduBridgeAI"}
                              </span>

                              {isAI &&
                                index === 0 && (
                                  <span className="rounded-md bg-blue-50 dark:bg-blue-950/30 px-1.5 py-0.5 text-[8px] font-black text-blue-600 dark:text-blue-400">
                                    MENTOR
                                  </span>
                                )}

                            </div>

                            <div
                              className={`relative rounded-[1.4rem] px-5 py-4 shadow-sm ${
                                isUser
                                  ? "rounded-tr-md bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-blue-600/10"
                                  : "rounded-tl-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                              }`}
                            >

                              <div className="whitespace-pre-wrap break-words text-sm leading-7 sm:text-[15px]">
                                {msg.text}
                              </div>

                            </div>

                            {/* MESSAGE META */}

                            <div
                              className={`mt-1.5 flex items-center gap-1.5 ${
                                isUser
                                  ? "justify-end"
                                  : ""
                              }`}
                            >

                              {messageTimes[index] && (
                                <span className="text-[9px] text-slate-400">
                                  {messageTimes[index]}
                                </span>
                              )}

                            </div>

                            {/* AI ACTIONS */}

                            {isAI && (

                              <div className="mt-2 flex items-center gap-0.5">

                                <button
                                  onClick={() =>
                                    copyMessage(
                                      msg.text,
                                      index
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 hover:text-blue-500 transition"
                                >

                                  {copiedIndex ===
                                  index ? (
                                    <>
                                      <Check
                                        size={12}
                                      />
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy
                                        size={12}
                                      />
                                      Copy
                                    </>
                                  )}

                                </button>

                                <button
                                  onClick={() =>
                                    speakMessage(
                                      msg.text,
                                      index
                                    )
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-bold text-slate-400 hover:bg-violet-50 dark:hover:bg-violet-950/20 hover:text-violet-500 transition"
                                >

                                  <Volume2
                                    size={12}
                                  />

                                  {speakingIndex ===
                                  index
                                    ? "Stop"
                                    : "Listen"}

                                </button>

                                <button
                                  onClick={() => toggleSavedInsight(msg.text)}
                                  className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-bold transition ${isSavedInsight(msg.text) ? "bg-amber-50 dark:bg-amber-950/30 text-amber-500" : "text-slate-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:text-amber-500"}`}
                                  title={isSavedInsight(msg.text) ? "Remove from saved insights" : "Save insight"}
                                >
                                  <Star size={12} fill={isSavedInsight(msg.text) ? "currentColor" : "none"} />
                                  {isSavedInsight(msg.text) ? "Saved" : "Save"}
                                </button>

                                <button
                                  onClick={() =>
                                    handleFeedback(
                                      index,
                                      "positive"
                                    )
                                  }
                                  className={`rounded-lg p-1.5 transition ${
                                    feedback[index] ===
                                    "positive"
                                      ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600"
                                      : "text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:text-emerald-500"
                                  }`}
                                  title="Helpful"
                                >
                                  <ThumbsUp
                                    size={12}
                                  />
                                </button>

                                <button
                                  onClick={() =>
                                    handleFeedback(
                                      index,
                                      "negative"
                                    )
                                  }
                                  className={`rounded-lg p-1.5 transition ${
                                    feedback[index] ===
                                    "negative"
                                      ? "bg-red-50 dark:bg-red-950/30 text-red-500"
                                      : "text-slate-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-500"
                                  }`}
                                  title="Not helpful"
                                >
                                  <ThumbsDown
                                    size={12}
                                  />
                                </button>

                              </div>

                            )}

                          </div>

                        </div>

                      </motion.div>

                    );
                  })
                  )}

                  {/* TYPING */}

                  <AnimatePresence>

                    {workspaceMode === "mentor" && typing && (

                      <motion.div
                        initial={{
                          opacity: 0,
                          y: 8,
                        }}
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        exit={{
                          opacity: 0,
                        }}
                        className="flex justify-start"
                      >

                        <div className="flex gap-3">

                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                            <Bot size={16} />
                          </div>

                          <div>

                            <div className="mb-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              EduBridgeAI is thinking
                            </div>

                            <div className="rounded-2xl rounded-tl-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 shadow-sm">

                              <div className="flex items-center gap-1.5">

                                {[0, 1, 2].map(
                                  (item) => (
                                    <motion.span
                                      key={item}
                                      animate={{
                                        y: [
                                          0,
                                          -4,
                                          0,
                                        ],
                                        opacity: [
                                          0.4,
                                          1,
                                          0.4,
                                        ],
                                      }}
                                      transition={{
                                        duration: 0.9,
                                        repeat:
                                          Infinity,
                                        delay:
                                          item *
                                          0.15,
                                      }}
                                      className="h-2 w-2 rounded-full bg-blue-500"
                                    />
                                  )
                                )}

                              </div>

                            </div>

                          </div>

                        </div>

                      </motion.div>

                    )}

                  </AnimatePresence>

                  <div ref={messagesEndRef} />

                </div>

              </div>

              {/* =================================================
                  INPUT
              ================================================= */}

              <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">

                <div className="mx-auto max-w-4xl">

                  <div className="relative flex items-end gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-2 focus-within:border-blue-400 dark:focus-within:border-blue-700 focus-within:ring-4 focus-within:ring-blue-500/5 transition">

                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      disabled={
                        loading ||
                        workspaceMode !== "mentor" ||
                        !voiceSupported
                      }
                      className={`hidden sm:flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl transition ${
                        isListening
                          ? "bg-red-500 text-white shadow-lg shadow-red-500/25 hover:bg-red-600"
                          : "text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-blue-500"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                      title={
                        !voiceSupported
                          ? "Voice input is not supported in this browser"
                          : isListening
                          ? "Stop voice input"
                          : "Start voice input"
                      }
                      aria-label={
                        isListening
                          ? "Stop voice input"
                          : "Start voice input"
                      }
                    >
                      <Mic size={18} />
                    </button>

                    <textarea
                      ref={inputRef}
                      value={message}
                      onChange={(event) =>
                        setMessage(
                          event.target.value.slice(
                            0,
                            2000
                          )
                        )
                      }
                      onKeyDown={handleKeyDown}
                      disabled={loading || workspaceMode !== "mentor"}
                      rows={1}
                      placeholder="Ask your admission mentor anything..."
                      className="min-h-[44px] max-h-32 flex-1 resize-none bg-transparent px-2 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
                    />

                    <motion.button
                      whileHover={{
                        scale: 1.03,
                      }}
                      whileTap={{
                        scale: 0.95,
                      }}
                      onClick={() =>
                        sendMessage()
                      }
                      disabled={
                        loading ||
                        workspaceMode !== "mentor" ||
                        !message.trim()
                      }
                      className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-lg shadow-blue-600/20 disabled:from-slate-400 disabled:to-slate-500 disabled:shadow-none transition"
                    >

                      {loading ? (
                        <motion.div
                          animate={{
                            rotate: 360,
                          }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                        />
                      ) : (
                        <ArrowUp size={19} />
                      )}

                    </motion.button>

                  </div>

                  <div className="mt-2 flex items-center justify-between px-1">

                    <div className="flex items-center gap-2 text-[10px] text-slate-400">

                      <Sparkles size={11} />

                      <span>
                        AI-generated guidance • Verify important
                        admissions decisions
                      </span>

                    </div>

                    <span className="text-[10px] font-semibold text-slate-400">
                      {message.length}/2000
                    </span>

                  </div>

                </div>

              </div>

            </section>

            {/* ==================================================
                BOTTOM CAPABILITY STRIP
            ================================================== */}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">

              {[
                {
                  icon: GraduationCap,
                  title: "Admissions",
                  text: "Strategy",
                },
                {
                  icon: Target,
                  title: "Universities",
                  text: "Discovery",
                },
                {
                  icon: Star,
                  title: "Scholarships",
                  text: "Funding",
                },
                {
                  icon: Brain,
                  title: "Profile",
                  text: "Intelligence",
                },
              ].map((item) => {

                const Icon = item.icon;

                return (

                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
                  >

                    <div className="flex items-center gap-3">

                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-500">
                        <Icon size={17} />
                      </div>

                      <div>

                        <p className="text-xs font-black">
                          {item.title}
                        </p>

                        <p className="text-[10px] text-slate-400">
                          {item.text}
                        </p>

                      </div>

                    </div>

                  </div>

                );

              })}

            </div>

          </div>

        </main>

        {/* ====================================================
            RIGHT INTELLIGENCE PANEL
        ==================================================== */}

        <AnimatePresence>

          {showProfilePanel && (

            <motion.aside
              initial={{
                width: 0,
                opacity: 0,
              }}
              animate={{
                width: 290,
                opacity: 1,
              }}
              exit={{
                width: 0,
                opacity: 0,
              }}
              transition={{
                duration: 0.25,
              }}
              className="hidden xl:block flex-shrink-0 overflow-hidden border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
            >

              <div className="w-[290px] p-5">

                <div className="flex items-center justify-between">

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                      Intelligence
                    </p>

                    <h3 className="mt-1 text-sm font-black">
                      Your admission context
                    </h3>

                  </div>

                  <button
                    onClick={() =>
                      setShowProfilePanel(false)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    <X size={15} />
                  </button>

                </div>

                {/* READINESS */}

                <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-violet-50 dark:from-blue-950/20 dark:to-violet-950/20 p-5">

                  <div className="flex items-center justify-between">

                    <div>

                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Profile readiness
                      </p>

                      <p className="mt-2 text-3xl font-black text-slate-900 dark:text-white">

                        {readinessScore}

                        <span className="text-base text-slate-400">
                          /100
                        </span>

                      </p>

                    </div>

                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-sm">

                      <div className="text-sm font-black text-blue-600 dark:text-blue-400">
                        {readinessScore}%
                      </div>

                    </div>

                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/80 dark:bg-slate-800">

                    <motion.div
                      initial={{
                        width: 0,
                      }}
                      animate={{
                        width: `${readinessScore}%`,
                      }}
                      transition={{
                        duration: 1,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500"
                    />

                  </div>

                  <p className="mt-3 text-[10px] leading-5 text-slate-500 dark:text-slate-400">
                    Complete more profile information to give
                    your AI mentor better context.
                  </p>

                </div>

                {/* PROFILE DATA */}

                <div className="mt-5">

                  <div className="mb-3 flex items-center justify-between">

                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Profile
                    </p>

                    <User
                      size={13}
                      className="text-slate-400"
                    />

                  </div>

                  <div className="space-y-2">

                    {[
                      {
                        label: "Student",
                        value:
                          profile?.fullName ||
                          "Not specified",
                      },

                      {
                        label: "Major",
                        value:
                          profile?.major ||
                          "Not specified",
                      },

                      {
                        label: "Dream university",
                        value:
                          profile?.dreamUniversity ||
                          "Not specified",
                      },

                      {
                        label: "Class",
                        value:
                          profile?.currentClass ||
                          "Not specified",
                      },

                      {
                        label: "SAT",
                        value:
                          profile?.sat ||
                          "Not provided",
                      },
                    ].map((item) => (

                      <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3"
                      >

                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          {item.label}
                        </p>

                        <p className="mt-1 truncate text-xs font-bold text-slate-700 dark:text-slate-200">
                          {item.value}
                        </p>

                      </div>

                    ))}

                  </div>

                </div>

                {/* MENTOR INSIGHT */}

                <div className="mt-5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 p-4">

                  <div className="flex gap-3">

                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-600">
                      <Lightbulb size={15} />
                    </div>

                    <div>

                      <p className="text-xs font-black text-amber-800 dark:text-amber-300">
                        Mentor insight
                      </p>

                      <p className="mt-1 text-[10px] leading-5 text-amber-700 dark:text-amber-400">
                        Ask me to build a roadmap based on
                        your current profile and target
                        universities.
                      </p>

                    </div>

                  </div>

                </div>

                {/* STATUS */}

                <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-2.5">

                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />

                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                    AI context synchronization active
                  </span>

                </div>

              </div>

            </motion.aside>

          )}

        </AnimatePresence>

      </div>

      {/* ======================================================
          MOBILE PROFILE DRAWER
      ====================================================== */}

      <AnimatePresence>

        {showMobileProfile && (

          <>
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
              onClick={() =>
                setShowMobileProfile(false)
              }
              className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              initial={{
                x: "100%",
              }}
              animate={{
                x: 0,
              }}
              exit={{
                x: "100%",
              }}
              transition={{
                type: "spring",
                damping: 28,
              }}
              className="fixed right-0 top-0 z-[60] h-full w-[88%] max-w-sm overflow-y-auto border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 shadow-2xl lg:hidden"
            >

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Intelligence
                  </p>

                  <h2 className="mt-1 text-lg font-black">
                    Admission context
                  </h2>

                </div>

                <button
                  onClick={() =>
                    setShowMobileProfile(false)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-500"
                >
                  <X size={17} />
                </button>

              </div>

              <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 p-5 text-white">

                <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Profile readiness
                </p>

                <p className="mt-2 text-4xl font-black">

                  {readinessScore}

                  <span className="text-base text-white/50">
                    /100
                  </span>

                </p>

                <div className="mt-4 h-2 rounded-full bg-white/20">

                  <div
                    style={{
                      width: `${readinessScore}%`,
                    }}
                    className="h-full rounded-full bg-white transition-all"
                  />

                </div>

              </div>

              <div className="mt-5 space-y-2">

                {[
                  {
                    label: "Student",
                    value:
                      profile?.fullName ||
                      "Not specified",
                  },

                  {
                    label: "Major",
                    value:
                      profile?.major ||
                      "Not specified",
                  },

                  {
                    label: "Dream university",
                    value:
                      profile?.dreamUniversity ||
                      "Not specified",
                  },

                  {
                    label: "Current class",
                    value:
                      profile?.currentClass ||
                      "Not specified",
                  },

                  {
                    label: "SAT",
                    value:
                      profile?.sat ||
                      "Not provided",
                  },
                ].map((item) => (

                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4"
                  >

                    <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-1 text-sm font-bold">
                      {item.value}
                    </p>

                  </div>

                ))}

              </div>

            </motion.div>
          </>

        )}

      </AnimatePresence>

      {/* ======================================================
          CONTEXT MENU
      ====================================================== */}

      <AnimatePresence>

        {showMenu && (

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
            className="fixed right-4 top-[70px] z-50 w-52 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-2xl"
          >

            <button
              onClick={() => {
                clearChat();
                setShowMenu(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Plus size={15} />
              New conversation
            </button>

            <button
              onClick={() => {
                setShowProfilePanel(
                  (previous) => !previous
                );

                setShowMenu(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <PanelLeft size={15} />
              Toggle intelligence panel
            </button>

            <button
              onClick={() => {
                searchInputRef.current?.focus();

                setSearchFocused(true);

                setShowMenu(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Search size={15} />
              Search mentor tools
            </button>

            <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

            <button
              onClick={() => {
                if (window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }

                setSpeakingIndex(null);

                setShowMenu(false);
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Volume2 size={15} />
              Stop voice playback
            </button>

          </motion.div>

        )}

      </AnimatePresence>

    </div>
  );
}