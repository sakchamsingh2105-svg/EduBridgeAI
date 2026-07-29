import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

export default function NotificationSettings({
  settings,
  toggle,
}) {
  return (
    <SectionCard
      icon="🔔"
      title="Notifications"
      subtitle="Choose what updates EduBridgeAI should send you."
    >

      <SettingSwitch
        title="Email Notifications"
        description="Receive important updates through email."
        checked={settings.emailNotifications}
        onChange={() => toggle("emailNotifications")}
      />

      <SettingSwitch
        title="Deadline Reminders"
        description="Get reminders before university application deadlines."
        checked={settings.deadlineReminders}
        onChange={() => toggle("deadlineReminders")}
      />

      <SettingSwitch
        title="Scholarship Alerts"
        description="Receive alerts whenever scholarships match your profile."
        checked={settings.scholarshipAlerts}
        onChange={() => toggle("scholarshipAlerts")}
      />

      <SettingSwitch
        title="Weekly Reports"
        description="Receive a weekly summary of your admission progress."
        checked={settings.weeklyReports}
        onChange={() => toggle("weeklyReports")}
      />

      <SettingSwitch
        title="AI Suggestions"
        description="Allow EduBridgeAI to recommend personalized improvements."
        checked={settings.aiSuggestions}
        onChange={() => toggle("aiSuggestions")}
      />

      {/* Notification Status */}

      <div className="mt-8 rounded-2xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 p-5">

        <div className="flex items-center gap-3">

          <div className="text-3xl">
            📬
          </div>

          <div>

            <h3 className="font-semibold text-slate-900 dark:text-white">
              Stay Updated
            </h3>

            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Important reminders help you never miss university deadlines,
              scholarship opportunities, and AI recommendations.
            </p>

          </div>

        </div>

      </div>

    </SectionCard>
  );
}