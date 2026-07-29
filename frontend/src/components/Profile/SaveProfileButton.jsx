import { CheckCircleIcon } from "@heroicons/react/24/solid";

export default function SaveProfileButton({
  loading,
  onSave,
}) {
  return (
    <div className="mt-10 flex justify-end">

      <button
        onClick={onSave}
        disabled={loading}
        className="
          flex
          items-center
          gap-3
          px-8
          py-4
          rounded-2xl
          bg-gradient-to-r
          from-blue-600
          to-indigo-600
          hover:from-blue-700
          hover:to-indigo-700
          disabled:opacity-60
          text-white
          font-semibold
          shadow-lg
          transition-all
          duration-300
          hover:scale-105
        "
      >
        <CheckCircleIcon className="w-6 h-6" />

        {loading
          ? "Saving..."
          : "Save Profile"}

      </button>

    </div>
  );
}