import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

import { auth } from "../../firebase";

import {
  DEFAULT_AI_SETTINGS,
  getAISettings,
  saveAISettings,
} from "../../services/aiSettingsService";

export default function AISettings() {
  // ==========================================================
  // STATE
  // ==========================================================

  const [settings, setSettings] = useState(
    DEFAULT_AI_SETTINGS
  );

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  // ==========================================================
  // LOAD SETTINGS
  // ==========================================================

  useEffect(() => {
    let mounted = true;
    let unsubscribe = null;

    async function loadSettings(user) {
      try {
        if (!user) {
          if (mounted) {
            setSettings(DEFAULT_AI_SETTINGS);
            setLoading(false);
          }

          return;
        }

        setLoading(true);

        console.log(
          "🤖 Loading AI settings for:",
          user.uid
        );

        const savedSettings = await getAISettings(
          user.uid
        );

        if (!mounted) {
          return;
        }

        setSettings({
          ...DEFAULT_AI_SETTINGS,
          ...savedSettings,
        });

        console.log(
          "✅ AI settings loaded:",
          savedSettings
        );
      } catch (error) {
        console.error(
          "❌ Failed to load AI settings:",
          error
        );

        if (mounted) {
          toast.error(
            "Failed to load AI preferences."
          );

          setSettings(DEFAULT_AI_SETTINGS);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    // --------------------------------------------------------
    // Wait for Firebase authentication state
    // --------------------------------------------------------

    unsubscribe = auth.onAuthStateChanged(
      async (user) => {
        await loadSettings(user);
      }
    );

    return () => {
      mounted = false;

      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  // ==========================================================
  // SAVE SETTING
  // ==========================================================

  async function updateSetting(key, value) {
    if (saving) {
      return;
    }

    const previousSettings = settings;

    const updatedSettings = {
      ...settings,
      [key]: value,
    };

    // --------------------------------------------------------
    // UPDATE UI IMMEDIATELY
    // --------------------------------------------------------

    setSettings(updatedSettings);

    // --------------------------------------------------------
    // CHECK AUTH
    // --------------------------------------------------------

    const user = auth.currentUser;

    if (!user) {
      console.warn(
        "⚠️ Cannot save AI settings: user not logged in."
      );

      setSettings(previousSettings);

      toast.error(
        "Please log in before changing AI preferences."
      );

      return;
    }

    try {
      setSaving(true);

      console.log(
        "💾 Saving AI setting:",
        key,
        value
      );

      await saveAISettings(
        updatedSettings
      );

      console.log(
        "✅ AI settings saved successfully:",
        updatedSettings
      );

      // ------------------------------------------------------
      // Make sure UI contains the exact saved values
      // ------------------------------------------------------

      setSettings({
        ...DEFAULT_AI_SETTINGS,
        ...updatedSettings,
      });
    } catch (error) {
      console.error(
        "❌ Failed to save AI settings:",
        error
      );

      // ------------------------------------------------------
      // ROLLBACK
      // ------------------------------------------------------

      setSettings(previousSettings);

      toast.error(
        "Unable to save AI preference."
      );
    } finally {
      setSaving(false);
    }
  }

  // ==========================================================
  // CREATIVITY VALUE
  // ==========================================================

  function getCreativityValue() {
    switch (settings.creativity) {
      case "Low":
        return 20;

      case "High":
        return 90;

      case "Medium":
      default:
        return 50;
    }
  }

  // ==========================================================
  // CREATIVITY CHANGE
  // ==========================================================

  function handleCreativityChange(event) {
    const value = Number(
      event.target.value
    );

    let creativity;

    if (value < 35) {
      creativity = "Low";
    } else if (value < 70) {
      creativity = "Medium";
    } else {
      creativity = "High";
    }

    updateSetting(
      "creativity",
      creativity
    );
  }

  // ==========================================================
  // AI TIP
  // ==========================================================

  function getAITip() {
    if (
      settings.responseLength === "Short" &&
      settings.creativity === "Low"
    ) {
      return "Short responses with Low creativity are useful when you want quick, direct and focused answers.";
    }

    if (
      settings.responseLength === "Short" &&
      settings.creativity === "High"
    ) {
      return "Short responses with High creativity are useful for quick brainstorming and idea generation.";
    }

    if (
      settings.responseLength === "Detailed" &&
      settings.creativity === "High"
    ) {
      return "Detailed responses with High creativity are useful for brainstorming, essays, projects and exploring different possibilities.";
    }

    if (
      settings.responseLength === "Detailed"
    ) {
      return "Detailed responses are useful when you want step-by-step explanations, application strategies and deeper guidance.";
    }

    if (
      settings.creativity === "High"
    ) {
      return "Higher creativity can be useful for brainstorming essays, projects, extracurricular ideas and unique approaches.";
    }

    if (
      settings.creativity === "Low"
    ) {
      return "Lower creativity keeps responses more focused, predictable and direct.";
    }

    return "Balanced responses with Medium creativity provide the best admission guidance for most students.";
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <SectionCard
        icon="🤖"
        title="AI Preferences"
        subtitle="Customize how EduBridgeAI responds to you."
      >
        <div className="space-y-6">

          {/* Model skeleton */}

          <div className="animate-pulse">
            <div
              className="
                h-4
                w-24
                rounded
                bg-slate-200
                dark:bg-slate-700
                mb-3
              "
            />

            <div
              className="
                h-12
                w-full
                rounded-xl
                bg-slate-200
                dark:bg-slate-700
              "
            />
          </div>

          {/* Response length skeleton */}

          <div className="animate-pulse">
            <div
              className="
                h-4
                w-32
                rounded
                bg-slate-200
                dark:bg-slate-700
                mb-3
              "
            />

            <div
              className="
                h-12
                w-full
                rounded-xl
                bg-slate-200
                dark:bg-slate-700
              "
            />
          </div>

          {/* Creativity skeleton */}

          <div className="animate-pulse">
            <div
              className="
                h-4
                w-24
                rounded
                bg-slate-200
                dark:bg-slate-700
                mb-4
              "
            />

            <div
              className="
                h-3
                w-full
                rounded
                bg-slate-200
                dark:bg-slate-700
              "
            />
          </div>

          {/* Auto-save skeleton */}

          <div className="animate-pulse">
            <div
              className="
                h-16
                w-full
                rounded-xl
                bg-slate-200
                dark:bg-slate-700
              "
            />
          </div>

        </div>
      </SectionCard>
    );
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <SectionCard
      icon="🤖"
      title="AI Preferences"
      subtitle="Customize how EduBridgeAI responds to you."
    >

      {/* ======================================================
          SAVE STATUS
      ====================================================== */}

      <div
        className="
          flex
          items-center
          justify-end
          mb-5
          min-h-[24px]
        "
      >
        {saving ? (
          <span
            className="
              text-xs
              font-semibold
              text-blue-500
              flex
              items-center
              gap-2
            "
          >
            <span
              className="
                w-2
                h-2
                rounded-full
                bg-blue-500
                animate-pulse
              "
            />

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
          AI MODEL
      ====================================================== */}

      <div className="mb-8">

        <label
          className="
            block
            font-semibold
            text-slate-900
            dark:text-white
            mb-3
          "
        >
          AI Model
        </label>

        <select
          value={settings.model}
          disabled={saving}
          onChange={(e) =>
            updateSetting(
              "model",
              e.target.value
            )
          }
          className="
            w-full
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            text-slate-900
            dark:text-white
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          <option>
            Gemini 2.5 Flash
          </option>

          <option>
            GPT
          </option>

          <option>
            Auto Select
          </option>
        </select>

        <p
          className="
            mt-2
            text-xs
            text-slate-500
            dark:text-slate-400
          "
        >
          The selected model preference will be
          remembered for your account.
        </p>

      </div>


      {/* ======================================================
          RESPONSE LENGTH
      ====================================================== */}

      <div className="mb-8">

        <label
          className="
            block
            font-semibold
            text-slate-900
            dark:text-white
            mb-3
          "
        >
          Response Length
        </label>

        <select
          value={
            settings.responseLength
          }
          disabled={saving}
          onChange={(e) =>
            updateSetting(
              "responseLength",
              e.target.value
            )
          }
          className="
            w-full
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            text-slate-900
            dark:text-white
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          <option>
            Short
          </option>

          <option>
            Balanced
          </option>

          <option>
            Detailed
          </option>
        </select>

      </div>


      {/* ======================================================
          CREATIVITY
      ====================================================== */}

      <div className="mb-8">

        <label
          className="
            block
            font-semibold
            text-slate-900
            dark:text-white
            mb-4
          "
        >
          Creativity
        </label>

        <input
          type="range"
          min="0"
          max="100"
          value={getCreativityValue()}
          disabled={saving}
          onChange={
            handleCreativityChange
          }
          className="
            w-full
            accent-blue-600
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        />

        <div
          className="
            flex
            justify-between
            text-sm
            mt-2
            text-slate-500
            dark:text-slate-400
          "
        >
          <span>
            Low
          </span>

          <span
            className="
              font-semibold
              text-blue-600
            "
          >
            {settings.creativity}
          </span>

          <span>
            High
          </span>
        </div>

      </div>


      {/* ======================================================
          AUTO SAVE
      ====================================================== */}

      <SettingSwitch
        title="Auto-save Conversations"
        description="Automatically save AI conversations for future reference."
        checked={
          Boolean(settings.autoSave)
        }
        disabled={saving}
        onChange={() =>
          updateSetting(
            "autoSave",
            !Boolean(settings.autoSave)
          )
        }
      />


      {/* ======================================================
          AI TIP
      ====================================================== */}

      <div
        className="
          mt-8
          rounded-2xl
          bg-gradient-to-r
          from-blue-500
          to-indigo-600
          p-6
          text-white
        "
      >
        <h3
          className="
            text-lg
            font-bold
          "
        >
          💡 AI Tip
        </h3>

        <p
          className="
            mt-2
            opacity-90
            leading-7
          "
        >
          {getAITip()}
        </p>
      </div>

    </SectionCard>
  );
}