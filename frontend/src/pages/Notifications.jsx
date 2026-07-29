import { useState } from "react";
import Sidebar from "../components/Sidebar";

export default function Notifications() {
  const [notifications, setNotifications] = useState([
    {
      title: "Resume Reviewed",
      description: "Your resume has been analyzed successfully.",
      time: "2 hours ago",
      icon: "📄",
      new: true,
      color: "bg-green-500",
    },
    {
      title: "Essay Review Completed",
      description: "AI has finished reviewing your Common App essay.",
      time: "Yesterday",
      icon: "📝",
      new: true,
      color: "bg-blue-500",
    },
    {
      title: "Scholarship Match Found",
      description: "3 scholarships match your profile.",
      time: "2 days ago",
      icon: "💰",
      new: false,
      color: "bg-pink-500",
    },
    {
      title: "Application Deadline",
      description: "MIT application closes in 7 days.",
      time: "3 days ago",
      icon: "⏰",
      new: false,
      color: "bg-red-500",
    },
    {
      title: "Interview Session",
      description: "You completed an AI mock interview.",
      time: "Last Week",
      icon: "🎤",
      new: false,
      color: "bg-purple-500",
    },
  ]);

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        new: false,
      }))
    );
  };

  return (
    <>
      <Sidebar />

      <div className="ml-72 min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors p-10">

        <div className="max-w-6xl mx-auto">

          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl mb-10 flex justify-between items-center">

            <div>
              <h1 className="text-5xl font-bold">
                🔔 Notifications
              </h1>

              <p className="text-blue-100 mt-3">
                Never miss AI updates, scholarship alerts or application deadlines.
              </p>
            </div>

            <button
              onClick={markAllRead}
              className="bg-white text-blue-700 px-6 py-3 rounded-xl font-semibold hover:scale-105 transition"
            >
              Mark all as read
            </button>

          </div>

          <div className="space-y-6">

            {notifications.map((notification, index) => (

              <div
                key={index}
                className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 p-6 flex items-start gap-6"
              >

                <div
                  className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl text-white ${notification.color}`}
                >
                  {notification.icon}
                </div>

                <div className="flex-1">

                  <div className="flex items-center gap-3">

                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {notification.title}
                    </h2>

                    {notification.new && (
                      <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                        NEW
                      </span>
                    )}

                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mt-3">
                    {notification.description}
                  </p>

                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {notification.time}
                </div>

              </div>

            ))}

          </div>

        </div>

      </div>
    </>
  );
}