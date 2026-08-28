export default function VoiceTranscript({
  transcript,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 p-8">

      <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">
        📝 Live Transcript
      </h2>

      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800 min-h-[220px] p-6">

        {transcript ? (

          <p className="leading-8 text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
            {transcript}
          </p>

        ) : (

          <p className="text-slate-400">
            Your spoken answer will appear here...
          </p>

        )}

      </div>

    </div>
  );
}