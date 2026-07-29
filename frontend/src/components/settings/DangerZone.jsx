import toast from "react-hot-toast";
import SectionCard from "./SectionCard";

export default function DangerZone() {
  function deleteAccount() {
    toast.error(
      "Delete Account feature will be available in a future update."
    );
  }

  function resetSettings() {
    toast.success("Settings have been reset to default.");
  }

  return (
    <SectionCard
      icon="⚠️"
      title="Danger Zone"
      subtitle="These actions may permanently affect your account."
    >
      <div className="space-y-6">

        {/* Reset Settings */}

        <div className="flex justify-between items-center rounded-2xl border border-yellow-300 dark:border-yellow-800 p-6">

          <div>

            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Reset Settings
            </h3>

            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Restore all preferences to their default values.
            </p>

          </div>

          <button
            onClick={resetSettings}
            className="
              px-5
              py-3
              rounded-xl
              bg-yellow-500
              hover:bg-yellow-600
              text-white
              font-semibold
              transition
            "
          >
            Reset
          </button>

        </div>

        {/* Delete Account */}

        <div className="flex justify-between items-center rounded-2xl border border-red-300 dark:border-red-900 p-6">

          <div>

            <h3 className="font-bold text-lg text-red-600">
              Delete Account
            </h3>

            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Permanently remove your EduBridgeAI account and all associated
              data. This action cannot be undone.
            </p>

          </div>

          <button
            onClick={deleteAccount}
            className="
              px-5
              py-3
              rounded-xl
              bg-red-600
              hover:bg-red-700
              text-white
              font-semibold
              transition
            "
          >
            Delete
          </button>

        </div>

        {/* Warning */}

        <div className="rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-5">

          <h4 className="font-bold text-red-600">
            Important
          </h4>

          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
            Before deleting your account, consider exporting your essays,
            resumes, and application history. Deleted accounts cannot be
            recovered.
          </p>

        </div>

      </div>
    </SectionCard>
  );
}