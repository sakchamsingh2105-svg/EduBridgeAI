import { useState } from "react";
import toast from "react-hot-toast";

import SectionCard from "./SectionCard";

export default function StorageCard() {
  const [cacheSize] = useState("142 MB");
  const [savedChats] = useState(48);
  const [essays] = useState(12);
  const [resumes] = useState(6);

  function clearCache() {
    toast.success("Cache cleared successfully!");
  }

  function exportData() {
    toast.success("Preparing your data export...");
  }

  return (
    <SectionCard
      icon="💾"
      title="Storage & Data"
      subtitle="Manage your local data and storage usage."
    >
      <div className="grid md:grid-cols-2 gap-5">

        <StorageItem
          title="Cache Size"
          value={cacheSize}
        />

        <StorageItem
          title="Saved Chats"
          value={savedChats}
        />

        <StorageItem
          title="Essay Reviews"
          value={essays}
        />

        <StorageItem
          title="Resume Reviews"
          value={resumes}
        />

      </div>

      {/* Progress */}

      <div className="mt-8">

        <div className="flex justify-between mb-2">

          <span className="font-medium text-slate-700 dark:text-slate-300">
            Local Storage Usage
          </span>

          <span className="text-blue-600 font-semibold">
            28%
          </span>

        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700">

          <div
            className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
            style={{ width: "28%" }}
          />

        </div>

      </div>

      {/* Buttons */}

      <div className="flex flex-wrap gap-4 mt-8">

        <button
          onClick={clearCache}
          className="
            px-6
            py-3
            rounded-xl
            bg-blue-600
            hover:bg-blue-700
            text-white
            font-semibold
            transition
          "
        >
          Clear Cache
        </button>

        <button
          onClick={exportData}
          className="
            px-6
            py-3
            rounded-xl
            border
            border-slate-300
            dark:border-slate-700
            hover:bg-slate-100
            dark:hover:bg-slate-800
            transition
          "
        >
          Export My Data
        </button>

      </div>

    </SectionCard>
  );
}

function StorageItem({ title, value }) {
  return (
    <div className="rounded-2xl bg-slate-100 dark:bg-slate-800 p-5">

      <p className="text-sm text-slate-500 dark:text-slate-400">
        {title}
      </p>

      <h3 className="text-2xl font-bold mt-2 text-slate-900 dark:text-white">
        {value}
      </h3>

    </div>
  );
}