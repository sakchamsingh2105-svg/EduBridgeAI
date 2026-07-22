import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { getProfile } from "../services/profileService";
import {
  saveMessage,
  getChatHistory,
} from "../services/chatService";
import API_BASE_URL from "../config";

export default function Chat() {
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState(null);

  const [messages, setMessages] = useState([
    {
      sender: "AI",
      text:
        "Hello! 👋 I'm your AI Admission Mentor. I already know your academic profile and will personalize my advice automatically.",
    },
  ]);

  useEffect(() => {
    initializeChat();
  }, []);

  async function loadProfile() {
    if (!auth.currentUser) return;

    try {
      const data = await getProfile(auth.currentUser.uid);
      setProfile(data);
      console.log("✅ Profile Loaded:", data);
    } catch (error) {
      console.error("Failed to load profile:", error);
    }
  }

  async function initializeChat() {
    await loadProfile();

    if (!auth.currentUser) return;

    try {
      const history = await getChatHistory(auth.currentUser.uid);

      if (history.length > 0) {
        setMessages(
          history.map((msg) => ({
            sender: msg.sender,
            text: msg.text,
          }))
        );
      }
    } catch (error) {
      console.error("Failed to load chat history:", error);
    }
  }

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = message;

    // Show user's message immediately
    setMessages((prev) => [
      ...prev,
      {
        sender: "You",
        text: userMessage,
      },
    ]);

    // Save user's message
    if (auth.currentUser) {
      await saveMessage(auth.currentUser.uid, {
        sender: "You",
        text: userMessage,
      });
    }

    setMessage("");

    try {
      console.log("Sending request to backend...");

      // Build conversation history INCLUDING the newest message
      const history = [
        ...messages,
        {
          sender: "You",
          text: userMessage,
        },
      ].slice(-20);

      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          profile,
          history,
        }),
      });

      console.log("HTTP Status:", response.status);

      const rawText = await response.text();

      console.log("========== RAW BACKEND RESPONSE ==========");
      console.log(rawText);
      console.log("==========================================");

      const data = JSON.parse(rawText);

      console.log("Parsed JSON:");
      console.log(data);

      // Show AI reply
      setMessages((prev) => [
        ...prev,
        {
          sender: "AI",
          text: data.reply,
        },
      ]);

      // Save AI reply
      if (auth.currentUser) {
        await saveMessage(auth.currentUser.uid, {
          sender: "AI",
          text: data.reply,
        });
      }
    } catch (error) {
      console.error("❌ FRONTEND ERROR");
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "AI",
          text: "Backend connection failed.",
        },
      ]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 flex flex-col">

      <h1 className="text-4xl font-bold mb-2">
        AI Teacher 🤖
      </h1>

      {profile && (
        <div className="mb-6 bg-slate-800 rounded-xl p-4">

          <h2 className="text-lg font-semibold">
            Student Profile Loaded
          </h2>

          <p className="text-gray-300 mt-2">
            <strong>Name:</strong> {profile.fullName}
          </p>

          <p className="text-gray-300">
            <strong>Major:</strong> {profile.major}
          </p>

          <p className="text-gray-300">
            <strong>Dream University:</strong> {profile.dreamUniversity}
          </p>

          <p className="text-gray-300">
            <strong>Current Class:</strong> {profile.currentClass}
          </p>

        </div>
      )}

      <div className="flex-1 bg-slate-800 rounded-xl p-4 overflow-y-auto">

        {messages.map((msg, index) => (
          <div
            key={index}
            className={`mb-3 ${
              msg.sender === "You"
                ? "text-right"
                : "text-left"
            }`}
          >
            <span
              className={`inline-block px-4 py-2 rounded-lg ${
                msg.sender === "You"
                  ? "bg-blue-600"
                  : "bg-slate-700"
              }`}
            >
              {msg.text}
            </span>
          </div>
        ))}

      </div>

      <div className="flex mt-4 gap-2">

        <input
          type="text"
          placeholder="Ask your AI Teacher..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          className="flex-1 p-3 rounded-lg border border-gray-300 bg-white text-black"
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg"
        >
          Send
        </button>

      </div>

    </div>
  );
}