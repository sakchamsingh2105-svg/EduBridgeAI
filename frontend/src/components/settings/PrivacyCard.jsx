import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

export const DEFAULT_PRIVACY_SETTINGS = {
  profileVisible: false,
  analytics: true,
  twoFactor: false,
};

export default function PrivacyCard({
  settings = DEFAULT_PRIVACY_SETTINGS,
  toggleSetting,
  saving = false,
  twoFactorSetup,
}) {
  const profileVisible =
    Boolean(settings?.profileVisible);

  const analytics =
    Boolean(settings?.analytics);

  const twoFactor =
    Boolean(settings?.twoFactor);

  function handleToggle(key) {
    if (typeof toggleSetting !== "function") {
      console.warn(
        `PrivacyCard: toggleSetting function is missing for "${key}".`
      );

      return;
    }

    toggleSetting(key);
  }

  return (
    <SectionCard
      icon="🛡️"
      title="Privacy & Security"
      subtitle="Manage your privacy preferences and account security."
    >
      {/* ======================================================
          SAVE STATUS
      ======================================================= */}

      <div
        className="
          flex
          items-center
          justify-end
          min-h-[24px]
          mb-3
        "
      >
        {saving ? (
          <span
            className="
              text-xs
              font-semibold
              text-blue-500
            "
          >
            Saving...
          </span>
        ) : (
          <span
            className="
              text-xs
              font-semibold
              text-emerald-500
            "
          >
            ✓ Saved
          </span>
        )}
      </div>

      {/* ======================================================
          PUBLIC PROFILE
      ======================================================= */}

      <SettingSwitch
        title="Public Profile"
        description="Allow others to discover your public profile."
        checked={profileVisible}
        onChange={() =>
          handleToggle("profileVisible")
        }
        disabled={saving}
      />

      {/* ======================================================
          USAGE ANALYTICS
      ======================================================= */}

      <SettingSwitch
        title="Usage Analytics"
        description="Help improve EduBridgeAI by sharing anonymous usage data."
        checked={analytics}
        onChange={() =>
          handleToggle("analytics")
        }
        disabled={saving}
      />

      {/* ======================================================
          TWO FACTOR AUTHENTICATION
      ======================================================= */}

      <SettingSwitch
  title="Two-Factor Authentication"
  description={
    twoFactor
      ? "Two-factor authentication is protecting your account."
      : "Protect your account with an additional verification code sent to your phone."
  }
  checked={twoFactor}
  onChange={() => {
    if (
      twoFactor &&
      typeof twoFactorSetup?.disable ===
        "function"
    ) {
      twoFactorSetup.disable();
      return;
    }

    if (
      !twoFactor &&
      typeof twoFactorSetup?.enable ===
        "function"
    ) {
      twoFactorSetup.enable();
      return;
    }

    handleToggle("twoFactor");
  }}
  disabled={saving}
/>

      {/* ======================================================
          TWO FACTOR INFORMATION
      ======================================================= */}

      <div
        className="
          mt-4
          rounded-xl
          bg-blue-50
          dark:bg-blue-950/20
          border
          border-blue-200
          dark:border-blue-900
          p-4
        "
      >
        <div className="flex items-start gap-3">
          <span className="text-lg">
            🔐
          </span>

          <div>
            <p
              className="
                text-sm
                font-semibold
                text-blue-700
                dark:text-blue-400
              "
            >
              Two-factor authentication
            </p>

            <p
              className="
                mt-1
                text-xs
                leading-5
                text-blue-600
                dark:text-blue-300
              "
            >
              {twoFactor
                ? "Your account is currently configured to use two-factor authentication."
                : "Enable two-factor authentication to add an additional verification step when signing in."}
            </p>

            <p
              className="
                mt-2
                text-[11px]
                leading-5
                text-blue-500
                dark:text-blue-400
              "
            >
              The setting above controls your account preference.
              The actual Firebase verification setup will be completed
              during the security setup process.
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          SECURITY STATUS
      ======================================================= */}

      <div
        className="
          mt-8
          rounded-2xl
          bg-green-50
          dark:bg-green-950/20
          border
          border-green-200
          dark:border-green-900
          p-5
        "
      >
        <h3
          className="
            font-semibold
            text-green-700
            dark:text-green-400
          "
        >
          🛡 Security Status
        </h3>

        <div
          className="
            mt-4
            space-y-3
            text-sm
          "
        >
          {/* Email Verification */}

          <div
            className="
              flex
              justify-between
              items-center
              gap-4
            "
          >
            <span
              className="
                text-slate-700
                dark:text-slate-300
              "
            >
              Email Verification
            </span>

            <span
              className="
                font-semibold
                text-green-600
              "
            >
              ✓ Enabled
            </span>
          </div>

          {/* Secure Authentication */}

          <div
            className="
              flex
              justify-between
              items-center
              gap-4
            "
          >
            <span
              className="
                text-slate-700
                dark:text-slate-300
              "
            >
              Secure Authentication
            </span>

            <span
              className="
                font-semibold
                text-green-600
              "
            >
              ✓ Firebase
            </span>
          </div>

          {/* Encrypted Connection */}

          <div
            className="
              flex
              justify-between
              items-center
              gap-4
            "
          >
            <span
              className="
                text-slate-700
                dark:text-slate-300
              "
            >
              Encrypted Connection
            </span>

            <span
              className="
                font-semibold
                text-green-600
              "
            >
              ✓ HTTPS
            </span>
          </div>

          {/* Two Factor */}

          <div
            className="
              flex
              justify-between
              items-center
              gap-4
            "
          >
            <span
              className="
                text-slate-700
                dark:text-slate-300
              "
            >
              Two-Factor Authentication
            </span>

            <span
              className={`font-semibold ${
                twoFactor
                  ? "text-green-600"
                  : "text-orange-500"
              }`}
            >
              {twoFactor
                ? "✓ Enabled"
                : "Disabled"}
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================
          INFORMATION
      ======================================================= */}

      <div
        className="
          mt-5
          rounded-xl
          bg-slate-50
          dark:bg-slate-800/60
          border
          border-slate-200
          dark:border-slate-700
          p-4
        "
      >
        <p
          className="
            text-xs
            leading-6
            text-slate-500
            dark:text-slate-400
          "
        >
          Your privacy preferences are saved to your
          EduBridgeAI account and will remain available
          when you sign in again.
        </p>
      </div>
    </SectionCard>
  );
}