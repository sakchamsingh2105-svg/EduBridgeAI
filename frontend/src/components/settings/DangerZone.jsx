import { useState } from "react";
import toast from "react-hot-toast";
import { deleteUser } from "firebase/auth";

import SectionCard from "./SectionCard";
import { auth } from "../../firebase";

export default function DangerZone({
  onResetSettings,
}) {
  const [deleting, setDeleting] = useState(false);

  async function deleteAccount() {
    const user = auth.currentUser;

    if (!user) {
      toast.error("You are not currently signed in.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your EduBridgeAI account?\n\nThis will remove your Firebase Authentication account. This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      await deleteUser(user);

      localStorage.clear();

      toast.success(
        "Your account has been deleted."
      );
    } catch (error) {
      console.error("Account deletion error:", error);

      if (error.code === "auth/requires-recent-login") {
        toast.error(
          "For security, please sign in again before deleting your account."
        );
      } else {
        toast.error(
          "Unable to delete your account."
        );
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <SectionCard
      icon="⚠️"
      title="Danger Zone"
      subtitle="Actions that affect your account and preferences."
    >
      {/* Reset */}

      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-5 rounded-2xl border border-yellow-300 dark:border-yellow-800 p-6">
        <div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white">
            Reset Settings
          </h3>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Restore all EduBridgeAI preferences to their default values.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetSettings}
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

      {/* Delete */}

      <div className="mt-6 flex flex-col md:flex-row md:justify-between md:items-center gap-5 rounded-2xl border border-red-300 dark:border-red-900 p-6">
        <div>
          <h3 className="font-bold text-lg text-red-600">
            Delete Account
          </h3>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Permanently remove your EduBridgeAI Firebase account.
            This action cannot be undone.
          </p>
        </div>

        <button
          type="button"
          onClick={deleteAccount}
          disabled={deleting}
          className="
            px-5
            py-3
            rounded-xl
            bg-red-600
            hover:bg-red-700
            disabled:opacity-50
            disabled:cursor-not-allowed
            text-white
            font-semibold
            transition
          "
        >
          {deleting
            ? "Deleting..."
            : "Delete Account"}
        </button>
      </div>

      {/* Warning */}

      <div className="mt-6 rounded-2xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-5">
        <h4 className="font-bold text-red-600">
          Important
        </h4>

        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
          Before deleting your account, consider exporting your
          essays, resumes, university comparisons, and application
          history. Firebase Authentication deletion cannot be undone.
        </p>
      </div>
    </SectionCard>
  );
}