export default function VoiceControls({
  listening,
  onStart,
  onStop,
}) {
  return (
    <div className="flex flex-wrap gap-5 mb-8">

      <button
        onClick={onStart}
        disabled={listening}
        className="px-8 py-4 rounded-2xl bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-bold shadow-lg transition"
      >
        🎤 Start Interview
      </button>

      <button
        onClick={onStop}
        disabled={!listening}
        className="px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold shadow-lg transition"
      >
        ⏹ Stop Recording
      </button>

    </div>
  );
}