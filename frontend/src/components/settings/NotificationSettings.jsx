import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";


// ============================================================
// NOTIFICATION SETTINGS
// ============================================================

export default function NotificationSettings({
  settings,
  toggle,
  saving = false,
}) {
  function handleToggle(key) {
    if (saving) return;

    if (typeof toggle === "function") {
      toggle(key);
    }
  }


  return (
    <SectionCard
      icon="🔔"
      title="Notifications"
      subtitle="Control the notifications and reminders you receive."
    >

      {/* ======================================================
          EMAIL NOTIFICATIONS
      ====================================================== */}

      <SettingSwitch
        title="Email Notifications"
        description="Receive important updates through email."
        checked={Boolean(settings?.emailNotifications)}
        onChange={() =>
          handleToggle("emailNotifications")
        }
        disabled={saving}
      />


      {/* ======================================================
          DEADLINE REMINDERS
      ====================================================== */}

      <SettingSwitch
        title="Deadline Reminders"
        description="Get reminders before university application deadlines."
        checked={Boolean(settings?.deadlineReminders)}
        onChange={() =>
          handleToggle("deadlineReminders")
        }
        disabled={saving}
      />


      {/* ======================================================
          SCHOLARSHIP ALERTS
      ====================================================== */}

      <SettingSwitch
        title="Scholarship Alerts"
        description="Receive alerts whenever scholarships match your profile."
        checked={Boolean(settings?.scholarshipAlerts)}
        onChange={() =>
          handleToggle("scholarshipAlerts")
        }
        disabled={saving}
      />


      {/* ======================================================
          WEEKLY REPORTS
      ====================================================== */}

      <SettingSwitch
        title="Weekly Reports"
        description="Receive a weekly summary of your admission progress."
        checked={Boolean(settings?.weeklyReports)}
        onChange={() =>
          handleToggle("weeklyReports")
        }
        disabled={saving}
      />


      {/* ======================================================
          AI SUGGESTIONS
      ====================================================== */}

      <SettingSwitch
        title="AI Suggestions"
        description="Allow EduBridgeAI to recommend personalized improvements."
        checked={Boolean(settings?.aiSuggestions)}
        onChange={() =>
          handleToggle("aiSuggestions")
        }
        disabled={saving}
      />


      {/* ======================================================
          SAVE STATUS
      ====================================================== */}

      <div className="mt-6 min-h-[24px]">

        {saving && (
          <div className="flex items-center gap-2 text-sm text-blue-500">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            Saving notification preferences...
          </div>
        )}

      </div>


      {/* ======================================================
          INFORMATION CARD
      ====================================================== */}

      <div className="mt-4 rounded-2xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 p-5">

        <div className="flex items-center gap-3">

          <div className="text-3xl">
            📬
          </div>

          <div>

            <h3 className="font-semibold text-slate-900 dark:text-white">
              Stay Updated
            </h3>

            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Your preferences are saved automatically.
              EduBridgeAI will use them when sending
              application reminders, scholarship alerts,
              weekly reports, and AI recommendations.
            </p>

          </div>

        </div>

      </div>

    </SectionCard>
  );
}