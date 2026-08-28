import { useEffect } from "react";
import toast from "react-hot-toast";

import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

import { useSettings } from "../../context/SettingsContext";

export default function AppearanceSettings() {
  const { settings, updateSetting, loading } = useSettings();

  const darkMode = settings.appearance.darkMode;
  const animations = settings.appearance.animations;
  const compactMode = settings.appearance.compactMode;

  /*
   * --------------------------------------------------
   * APPLY APPEARANCE PREFERENCES GLOBALLY
   * --------------------------------------------------
   */

  useEffect(() => {
    const root = document.documentElement;

    /*
     * Dark Mode
     */
    root.classList.toggle("dark", darkMode);

    /*
     * Reduced Motion
     */
    root.classList.toggle("reduce-motion", !animations);

    /*
     * Compact Mode
     */
    root.classList.toggle("compact-mode", compactMode);

    /*
     * Keep the browser UI synchronized
     */
    root.style.colorScheme = darkMode ? "dark" : "light";

    return () => {
      root.classList.remove("reduce-motion");
      root.classList.remove("compact-mode");
    };
  }, [darkMode, animations, compactMode]);

  /*
   * --------------------------------------------------
   * CHANGE HANDLER
   * --------------------------------------------------
   */

  async function handleChange(key, value, successMessage) {
    try {
      await updateSetting("appearance", key, value);

      if (successMessage) {
        toast.success(successMessage);
      }
    } catch (error) {
      console.error("Failed to update appearance setting:", error);

      toast.error("Unable to save appearance setting.");
    }
  }

  return (
    <SectionCard
      icon="🎨"
      title="Appearance"
      subtitle="Personalize how EduBridgeAI looks and feels."
    >
      {/* Dark Mode */}

      <SettingSwitch
        title="Dark Mode"
        description="Switch between light and dark appearance."
        checked={darkMode}
        onChange={() =>
          handleChange(
            "darkMode",
            !darkMode,
            !darkMode
              ? "Dark mode enabled."
              : "Light mode enabled."
          )
        }
        disabled={loading}
      />

      {/* Animations */}

      <SettingSwitch
        title="Animations"
        description="Enable smooth transitions and interface animations."
        checked={animations}
        onChange={() =>
          handleChange(
            "animations",
            !animations,
            !animations
              ? "Animations enabled."
              : "Animations reduced."
          )
        }
        disabled={loading}
      />

      {/* Compact Mode */}

      <SettingSwitch
        title="Compact Mode"
        description="Reduce spacing to display more content on screen."
        checked={compactMode}
        onChange={() =>
          handleChange(
            "compactMode",
            !compactMode,
            !compactMode
              ? "Compact mode enabled."
              : "Compact mode disabled."
          )
        }
        disabled={loading}
      />

      {/* Preview */}

      <div className="mt-8 rounded-2xl bg-slate-100 dark:bg-slate-800 p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          Preview
        </h3>

        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Your appearance preferences are applied instantly throughout
          EduBridgeAI and saved to your account.
        </p>

        <div className="mt-6 flex gap-4">
          {/* Preview Card 1 */}

          <div className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4">
            <div className="h-3 w-24 rounded bg-blue-600 mb-3" />

            <div className="h-2 w-full rounded bg-slate-200 dark:bg-slate-700 mb-2" />

            <div className="h-2 w-4/5 rounded bg-slate-200 dark:bg-slate-700" />
          </div>

          {/* Preview Card 2 */}

          <div className="flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 mb-3" />

            <div className="h-2 w-20 rounded bg-slate-200 dark:bg-slate-700 mb-2" />

            <div className="h-2 w-16 rounded bg-slate-200 dark:bg-slate-700" />
          </div>
        </div>
      </div>
    </SectionCard>
  );
}