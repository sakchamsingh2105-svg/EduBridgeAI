export default function DashboardFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 pt-10 pb-8">

      <div className="flex flex-col md:flex-row justify-between items-center gap-6">

        <div>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            EduBridgeAI
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            AI-powered college admission platform built to help students reach
            their dream universities.
          </p>

        </div>

        <div className="text-center md:text-right">

          <p className="font-semibold text-slate-900 dark:text-white">
            Version 1.0
          </p>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} EduBridgeAI
          </p>

        </div>

      </div>

    </footer>
  );
}