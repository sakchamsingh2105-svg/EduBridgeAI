export default function VoiceStatus({ status }) {
  return (
    <div className="mb-8 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">

      <h2 className="text-xl font-bold text-slate-800 dark:text-white">
        Status
      </h2>

      <p className="mt-3 text-lg text-blue-600 font-semibold">
        {status}
      </p>

    </div>
  );
}