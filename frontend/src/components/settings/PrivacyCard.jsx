import { useState } from "react";

import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

export default function PrivacyCard() {
  const [profileVisible, setProfileVisible] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <SectionCard
      icon="🔒"
      title="Privacy & Security"
      subtitle="Manage how your information is protected."
    >
      <SettingSwitch
        title="Public Profile"
        description="Allow others to discover your public profile."
        checked={profileVisible}
        onChange={() => setProfileVisible(!profileVisible)}
      />

      <SettingSwitch
        title="Usage Analytics"
        description="Help improve EduBridgeAI by sharing anonymous usage data."
        checked={analytics}
        onChange={() => setAnalytics(!analytics)}
      />

      <SettingSwitch
        title="Two-Factor Authentication"
        description="Add an extra layer of security to your account."
        checked={twoFactor}
        onChange={() => setTwoFactor(!twoFactor)}
      />

      <div className="mt-8 rounded-2xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 p-5">

        <h3 className="font-semibold text-green-700 dark:text-green-400">
          🛡 Security Status
        </h3>

        <div className="mt-4 space-y-2 text-sm">

          <div className="flex justify-between">
            <span>Email Verification</span>
            <span className="font-semibold text-green-600">
              ✓ Enabled
            </span>
          </div>

          <div className="flex justify-between">
            <span>Secure Authentication</span>
            <span className="font-semibold text-green-600">
              ✓ Firebase
            </span>
          </div>

          <div className="flex justify-between">
            <span>Encrypted Connection</span>
            <span className="font-semibold text-green-600">
              ✓ HTTPS
            </span>
          </div>

          <div className="flex justify-between">
            <span>Two-Factor Authentication</span>
            <span
              className={`font-semibold ${
                twoFactor
                  ? "text-green-600"
                  : "text-orange-500"
              }`}
            >
              {twoFactor ? "Enabled" : "Disabled"}
            </span>
          </div>

        </div>

      </div>
    </SectionCard>
  );
}