import { useEffect, useState } from "react";

const messages = [
  "🤖 Connecting to AI...",
  "📄 Reading your profile...",
  "🎓 Analyzing your academics...",
  "🏆 Evaluating extracurriculars...",
  "💰 Searching scholarships...",
  "📊 Comparing universities...",
  "✨ Generating personalized recommendations...",
];

export default function AILoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) =>
        prev === messages.length - 1 ? prev : prev + 1
      );
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center">

      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-lg">

        <div className="flex justify-center">

          <div className="w-20 h-20 rounded-full border-8 border-blue-200 border-t-blue-600 animate-spin"></div>

        </div>

        <h1 className="text-4xl font-bold text-center mt-8 text-blue-700">
          EduBridgeAI
        </h1>

        <p className="text-center text-gray-500 mt-3">
          Your AI Admission Mentor
        </p>

        <div className="mt-10 bg-slate-200 rounded-full h-3 overflow-hidden">

          <div className="bg-blue-600 h-3 animate-pulse w-full"></div>

        </div>

        <p className="text-center mt-8 text-lg font-semibold text-gray-700">
          {messages[messageIndex]}
        </p>

      </div>

    </div>
  );
}