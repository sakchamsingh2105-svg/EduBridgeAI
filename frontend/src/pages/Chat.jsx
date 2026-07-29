import { useEffect, useState, useRef } from "react";
import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import {
  saveMessage,
  getChatHistory,
} from "../services/chatService";
import API_BASE_URL from "../config";

const quickPrompts = [
  "How can I improve my profile?",
  "Suggest universities for me",
  "How do I get a full scholarship?",
  "Review my extracurriculars",
  "Create my admission roadmap",
];

export default function Chat() {
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(false);

  const [typing, setTyping] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "AI",
      text:
        "👋 Hello! I'm your EduBridgeAI Admission Mentor.\n\nI already know your academic profile and will personalize every answer for your university journey.",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    initializeChat();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function loadProfile() {
    if (!auth.currentUser) return;

    try {
      const data = await getProfile(auth.currentUser.uid);
      setProfile(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function initializeChat() {
    await loadProfile();

    if (!auth.currentUser) return;

    try {
      const history = await getChatHistory(
        auth.currentUser.uid
      );

      if (history.length > 0) {
        setMessages(
          history.map((msg) => ({
            sender: msg.sender,
            text: msg.text,
          }))
        );
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function clearChat() {
    const confirmed = window.confirm(
      "Clear this chat?"
    );

    if (!confirmed) return;

    setMessages([
      {
        sender: "AI",
        text:
          "👋 Hello! I'm your EduBridgeAI Admission Mentor.\n\nAsk me anything about admissions.",
      },
    ]);
  }

  async function sendMessage(customPrompt = null) {
    const userMessage = customPrompt || message;

    if (!userMessage.trim()) return;

    setLoading(true);

    setTyping(true);

    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        text: userMessage,
      },
    ]);

    if (auth.currentUser) {
      await saveMessage(auth.currentUser.uid, {
        sender: "You",
        text: userMessage,
      });
    }

    setMessage("");

    try {
      const history = [
        ...messages,
        {
          sender: "You",
          text: userMessage,
        },
      ].slice(-20);

      const response = await fetch(
        `${API_BASE_URL}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            message: userMessage,
            profile,
            history,
          }),
        }
      );

      const data = await response.json();

      setTyping(false);

      setMessages((prev) => [
        ...prev,
        {
          sender: "AI",
          text: data.reply,
        },
      ]);

      if (auth.currentUser) {
        await saveMessage(auth.currentUser.uid, {
          sender: "AI",
          text: data.reply,
        });
      }
    } catch (err) {
      console.error(err);

      setTyping(false);

      setMessages((prev) => [
        ...prev,
        {
          sender: "AI",
          text:
            "⚠ Unable to connect to the AI server.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }
  return (
  <div className="min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors">

    <div className="max-w-7xl mx-auto p-8">

      {/* Hero */}

      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 rounded-3xl shadow-xl p-10 text-white">

        <div className="flex flex-col lg:flex-row justify-between gap-8">

          <div>

            <h1 className="text-5xl font-bold">
              🤖 EduBridgeAI Assistant
            </h1>

            <p className="mt-5 text-blue-100 text-lg leading-8 max-w-3xl">

              Your personal AI admission mentor that already knows your
              academic profile and provides personalized guidance for
              college admissions, scholarships, essays, SAT preparation,
              interviews and career planning.

            </p>

          </div>

          <button
            onClick={clearChat}
            className="self-start bg-red-600 hover:bg-red-700 px-6 py-3 rounded-xl font-bold transition"
          >
            🗑 Clear Chat
          </button>

        </div>

      </div>

      {/* Profile */}

      {profile && (

        <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-slate-200 dark:border-slate-700 transition-colors">

          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">

            👤 Student Profile

          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Name
              </p>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {profile.fullName}
              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Major
              </p>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {profile.major}
              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Dream University
              </p>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {profile.dreamUniversity}
              </h3>

            </div>

            <div>

              <p className="text-slate-500 dark:text-slate-400">
                Current Class
              </p>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {profile.currentClass}
              </h3>

            </div>

          </div>

        </div>

      )}

      {/* Suggested Prompts */}

      <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl p-8 border border-slate-200 dark:border-slate-700">

        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">

          ⚡ Quick Questions

        </h2>

        <div className="flex flex-wrap gap-4 mt-6">

          {quickPrompts.map((prompt) => (

            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              disabled={loading}
              className="bg-blue-100 dark:bg-slate-800 hover:bg-blue-200 dark:hover:bg-slate-700 text-blue-700 dark:text-blue-300 px-5 py-3 rounded-xl font-semibold transition"
            >
              {prompt}
            </button>

          ))}

        </div>

      </div>

      {/* Chat */}

      <div className="mt-8 bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">

        <div className="bg-slate-900 text-white px-8 py-5 flex justify-between items-center">

          <h2 className="text-2xl font-bold">

            💬 Conversation

          </h2>

          <span className="text-green-400 font-semibold">
            ● Online
          </span>

        </div>

        <div className="h-[550px] overflow-y-auto p-8 bg-slate-50 dark:bg-slate-950 space-y-6">
                    {messages.map((msg, index) => (

            <div
              key={index}
              className={`flex ${
                msg.sender === "You"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              <div
                className={`max-w-[75%] rounded-3xl px-6 py-4 shadow-lg whitespace-pre-wrap break-words transition-all ${
                  msg.sender === "You"
                    ? "bg-blue-600 text-white rounded-br-md"
                    : "bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-bl-md border border-slate-200 dark:border-slate-700"
                }`}
              >

                <div className="flex items-center gap-2 mb-3">

                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      msg.sender === "You"
                        ? "bg-blue-500"
                        : "bg-green-600"
                    }`}
                  >
                    {msg.sender === "You" ? "👤" : "🤖"}
                  </div>

                  <span className="font-bold">
                    {msg.sender}
                  </span>

                </div>

                <div className="leading-8">
                  {msg.text}
                </div>

              </div>

            </div>

          ))}

          {typing && (

            <div className="flex justify-start">

              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl rounded-bl-md px-6 py-5 shadow-lg">

                <div className="flex items-center gap-2">

                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">

                    🤖

                  </div>

                  <span className="font-bold text-slate-800 dark:text-white">

                    AI

                  </span>

                </div>

                <div className="flex gap-2 mt-5">

                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>

                  <div
                    className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>

                  <div
                    className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  ></div>

                </div>

              </div>

            </div>

          )}

          <div ref={messagesEndRef}></div>

        </div>

        {/* Input Area */}

        <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6">

          <div className="flex gap-4">

            <input
              type="text"
              placeholder="Ask your AI mentor anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  sendMessage();
                }
              }}
              className="
                flex-1
                rounded-2xl
                border
                border-slate-300
                dark:border-slate-700
                bg-slate-50
                dark:bg-slate-800
                text-slate-900
                dark:text-white
                placeholder:text-slate-400
                px-6
                py-4
                outline-none
                focus:ring-2
                focus:ring-blue-500
                transition
              "
            />

            <button
              onClick={() => sendMessage()}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-500 text-white font-bold px-10 rounded-2xl transition"
            >
              {loading ? "..." : "Send"}
            </button>

          </div>

        </div>

      </div>
            {/* Footer */}

      <div className="mt-10 bg-slate-900 rounded-3xl p-10 text-center text-white">

        <h2 className="text-3xl font-bold">
          EduBridgeAI AI Admission Mentor
        </h2>

        <p className="mt-5 max-w-4xl mx-auto text-slate-300 leading-8">

          Your personalized AI assistant for every step of your college
          admission journey. Ask questions about universities,
          scholarships, essays, extracurricular activities, SAT strategy,
          interviews, financial aid, application planning and much more.

        </p>

        <div className="grid md:grid-cols-4 gap-6 mt-10">

          <div className="bg-slate-800 rounded-2xl p-6">

            <div className="text-4xl">
              🎓
            </div>

            <h3 className="font-bold mt-4">
              Admissions
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Personalized admission guidance.
            </p>

          </div>

          <div className="bg-slate-800 rounded-2xl p-6">

            <div className="text-4xl">
              💰
            </div>

            <h3 className="font-bold mt-4">
              Scholarships
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Find scholarships matching your profile.
            </p>

          </div>

          <div className="bg-slate-800 rounded-2xl p-6">

            <div className="text-4xl">
              📄
            </div>

            <h3 className="font-bold mt-4">
              Essays
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Improve your personal statements.
            </p>

          </div>

          <div className="bg-slate-800 rounded-2xl p-6">

            <div className="text-4xl">
              🤖
            </div>

            <h3 className="font-bold mt-4">
              AI Mentor
            </h3>

            <p className="text-sm text-slate-400 mt-2">
              Available 24/7 for every admission question.
            </p>

          </div>

        </div>

      </div>

    </div>

  </div>

);
}