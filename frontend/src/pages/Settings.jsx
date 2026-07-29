import { useState } from "react";

import Sidebar from "../components/Sidebar";

import AppearanceSettings from "../components/settings/AppearanceSettings";
import NotificationSettings from "../components/settings/NotificationSettings";
import AISettings from "../components/settings/AISettings";
import AccountCard from "../components/settings/AccountCard";
import PrivacyCard from "../components/settings/PrivacyCard";
import StorageCard from "../components/settings/StorageCard";
import DangerZone from "../components/settings/DangerZone";

import { useTheme } from "../context/ThemeContext";

export default function Settings() {
  // Theme Context
  const { darkMode, toggleTheme } = useTheme();

  // Notification Settings State
  const [settings, setSettings] = useState({
    emailNotifications: true,
    deadlineReminders: true,
    scholarshipAlerts: true,
    weeklyReports: true,
    aiSuggestions: true,
  });

  function toggle(key) {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  return (
    <>
      <Sidebar />

      <div className="ml-72 min-h-screen bg-slate-100 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto p-10">

          {/* Header */}
          <div className="mb-12">
            <h1 className="text-5xl font-bold text-slate-900 dark:text-white">
              ⚙️ Settings
            </h1>

            <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg">
              Customize your EduBridgeAI experience.
            </p>
          </div>

          {/* Settings Grid */}
          <div className="grid xl:grid-cols-2 gap-8">

            <AppearanceSettings
              darkMode={darkMode}
              toggleTheme={toggleTheme}
            />

            <NotificationSettings
              settings={settings}
              toggle={toggle}
            />

            <AISettings />

            <AccountCard />

            <PrivacyCard />

            <StorageCard />

          </div>

          {/* Danger Zone */}
          <div className="mt-8">
            <DangerZone />
          </div>

        </div>
      </div>
    </>
  );
}