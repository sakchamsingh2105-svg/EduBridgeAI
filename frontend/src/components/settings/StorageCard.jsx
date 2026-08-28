import { useEffect, useState } from "react";

import SectionCard from "./SectionCard";

// ============================================================
// STORAGE CARD
//
// Responsibilities:
// - Show real browser storage usage
// - Show estimated browser storage quota
// - Show real storage percentage
// - Allow cache clearing
// - Keep Firebase/cloud data safe
// ============================================================

export default function StorageCard({
  onClearCache,
  clearingCache = false,
}) {
  // ==========================================================
  // STORAGE STATE
  // ==========================================================

  const [storageInfo, setStorageInfo] = useState({
    usage: 0,
    quota: 0,
    percentage: 0,
  });

  const [loading, setLoading] = useState(true);

  // ==========================================================
  // LOAD STORAGE INFORMATION
  // ==========================================================

  async function loadStorageInfo() {
    try {
      setLoading(true);

      // ------------------------------------------------------
      // Modern Storage API
      // ------------------------------------------------------

      if (
        navigator.storage &&
        typeof navigator.storage.estimate === "function"
      ) {
        const estimate =
          await navigator.storage.estimate();

        const usage =
          Number(estimate.usage) || 0;

        const quota =
          Number(estimate.quota) || 0;

        const percentage =
          quota > 0
            ? Math.min(
                100,
                Math.round(
                  (usage / quota) * 100
                )
              )
            : 0;

        setStorageInfo({
          usage,
          quota,
          percentage,
        });

        return;
      }

      // ------------------------------------------------------
      // Fallback
      // ------------------------------------------------------

      setStorageInfo({
        usage: 0,
        quota: 0,
        percentage: 0,
      });
    } catch (error) {
      console.error(
        "Failed to calculate browser storage:",
        error
      );

      setStorageInfo({
        usage: 0,
        quota: 0,
        percentage: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // LOAD ON MOUNT
  // ==========================================================

  useEffect(() => {
    loadStorageInfo();

    // --------------------------------------------------------
    // Refresh storage information periodically.
    // --------------------------------------------------------

    const interval = setInterval(() => {
      loadStorageInfo();
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // ==========================================================
  // FORMAT BYTES
  // ==========================================================

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) {
      return "0 MB";
    }

    const units = [
      "Bytes",
      "KB",
      "MB",
      "GB",
      "TB",
    ];

    const index = Math.floor(
      Math.log(bytes) /
        Math.log(1024)
    );

    const safeIndex = Math.min(
      index,
      units.length - 1
    );

    const value =
      bytes /
      Math.pow(
        1024,
        safeIndex
      );

    if (safeIndex === 0) {
      return `${Math.round(value)} ${units[safeIndex]}`;
    }

    return `${value.toFixed(2)} ${units[safeIndex]}`;
  }

  // ==========================================================
  // STORAGE VALUES
  // ==========================================================

  const cacheSize =
    loading
      ? "Calculating..."
      : formatBytes(
          storageInfo.usage
        );

  const storagePercentage =
    loading
      ? 0
      : storageInfo.percentage;

  const quotaText =
    loading
      ? "Calculating..."
      : storageInfo.quota > 0
      ? formatBytes(
          storageInfo.quota
        )
      : "Unavailable";

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <SectionCard
      icon="💾"
      title="Storage"
      subtitle="Manage your local EduBridgeAI data."
    >
      {/* ====================================================
          STORAGE STATISTICS
      ===================================================== */}

      <div className="grid grid-cols-2 gap-5">
        <StorageItem
          title="Browser Storage"
          value={cacheSize}
        />

        <StorageItem
          title="Storage Quota"
          value={quotaText}
        />

        <StorageItem
          title="Saved Chats"
          value="Cloud"
          subtitle="Stored safely in Firebase"
        />

        <StorageItem
          title="Application Data"
          value="Cloud"
          subtitle="Essays & resumes stored in Firebase"
        />
      </div>

      {/* ====================================================
          STORAGE USAGE
      ===================================================== */}

      <div className="mt-8">
        <div className="flex justify-between mb-2">
          <span className="font-medium text-slate-700 dark:text-slate-300">
            Local Storage Usage
          </span>

          <span className="text-blue-600 dark:text-blue-400 font-semibold">
            {storagePercentage}%
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div
            className="
              h-3
              rounded-full
              bg-gradient-to-r
              from-blue-500
              to-indigo-600
              transition-all
              duration-700
            "
            style={{
              width: `${storagePercentage}%`,
            }}
          />
        </div>

        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          This is an estimated amount of browser storage
          currently used by EduBridgeAI.
        </p>
      </div>

      {/* ====================================================
          CLOUD DATA INFORMATION
      ===================================================== */}

      <div
        className="
          mt-6
          rounded-2xl
          border
          border-blue-100
          dark:border-blue-900/40
          bg-blue-50
          dark:bg-blue-950/30
          p-5
        "
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl">
            ☁️
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white">
              Your application data is stored securely
            </h4>

            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400">
              Your chats, essay reviews, resume reviews,
              profile information, and other account data
              are stored in Firebase. Clearing browser cache
              does not delete this information.
            </p>
          </div>
        </div>
      </div>

      {/* ====================================================
          ACTION BUTTONS
      ===================================================== */}

      <div className="flex flex-wrap gap-4 mt-8">
        <button
          type="button"
          onClick={onClearCache}
          disabled={
            clearingCache ||
            loading
          }
          className="
            px-6
            py-3
            rounded-xl
            bg-blue-600
            hover:bg-blue-700
            disabled:bg-blue-400
            disabled:cursor-not-allowed
            text-white
            font-semibold
            transition
            shadow-md
            hover:shadow-lg
          "
        >
          {clearingCache
            ? "⏳ Clearing..."
            : "🧹 Clear Cache"}
        </button>
      </div>

      {/* ====================================================
          INFORMATION
      ===================================================== */}

      <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
        Clearing cache removes temporary browser data only.
        Your Firebase account data remains untouched.
      </p>
    </SectionCard>
  );
}

// ============================================================
// STORAGE ITEM
// ============================================================

function StorageItem({
  title,
  value,
  subtitle,
}) {
  return (
    <div
      className="
        rounded-2xl
        bg-slate-50
        dark:bg-slate-800
        p-5
      "
    >
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {title}
      </p>

      <h3 className="text-2xl font-bold mt-2 text-slate-900 dark:text-white">
        {value}
      </h3>

      {subtitle && (
        <p className="text-xs mt-1 text-slate-400 dark:text-slate-500">
          {subtitle}
        </p>
      )}
    </div>
  );
}