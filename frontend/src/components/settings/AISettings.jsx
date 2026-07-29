import { useState } from "react";
import SectionCard from "./SectionCard";
import SettingSwitch from "./SettingSwitch";

export default function AISettings() {
  const [model, setModel] = useState("Gemini 2.5 Flash");
  const [responseLength, setResponseLength] = useState("Balanced");
  const [creativity, setCreativity] = useState("Medium");
  const [autoSave, setAutoSave] = useState(true);

  return (
    <SectionCard
      icon="🤖"
      title="AI Preferences"
      subtitle="Customize how EduBridgeAI responds to you."
    >
      {/* AI Model */}

      <div className="mb-8">

        <label className="block font-semibold text-slate-900 dark:text-white mb-3">
          AI Model
        </label>

        <select
          value={model}
          onChange={(e) => setModel(e.target.value)}
          className="
            w-full
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        >
          <option>Gemini 2.5 Flash</option>
          <option>GPT</option>
          <option>Auto Select</option>
        </select>

      </div>

      {/* Response Length */}

      <div className="mb-8">

        <label className="block font-semibold text-slate-900 dark:text-white mb-3">
          Response Length
        </label>

        <select
          value={responseLength}
          onChange={(e) => setResponseLength(e.target.value)}
          className="
            w-full
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            bg-white
            dark:bg-slate-800
            px-4
            py-3
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
          "
        >
          <option>Short</option>
          <option>Balanced</option>
          <option>Detailed</option>
        </select>

      </div>

      {/* Creativity */}

      <div className="mb-8">

        <label className="block font-semibold text-slate-900 dark:text-white mb-4">
          Creativity
        </label>

        <input
          type="range"
          min="0"
          max="100"
          value={
            creativity === "Low"
              ? 20
              : creativity === "Medium"
              ? 50
              : 90
          }
          onChange={(e) => {
            const value = Number(e.target.value);

            if (value < 35) {
              setCreativity("Low");
            } else if (value < 70) {
              setCreativity("Medium");
            } else {
              setCreativity("High");
            }
          }}
          className="w-full accent-blue-600"
        />

        <div className="flex justify-between text-sm mt-2 text-slate-500 dark:text-slate-400">

          <span>Low</span>

          <span className="font-semibold text-blue-600">
            {creativity}
          </span>

          <span>High</span>

        </div>

      </div>

      {/* Auto Save */}

      <SettingSwitch
        title="Auto-save Conversations"
        description="Automatically save AI conversations for future reference."
        checked={autoSave}
        onChange={() => setAutoSave(!autoSave)}
      />

      {/* Info */}

      <div className="mt-8 rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">

        <h3 className="text-lg font-bold">
          💡 AI Tip
        </h3>

        <p className="mt-2 opacity-90 leading-7">
          Balanced responses with Medium creativity provide the best
          admission guidance for most students.
        </p>

      </div>

    </SectionCard>
  );
}