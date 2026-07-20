import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import toast from "react-hot-toast";

export default function AIResultCard({
  title,
  subtitle,
  content,
}) {
  function copyReport() {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard!");
  }

  function downloadReport() {
    const blob = new Blob([content], {
      type: "text/markdown",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = `${title}.md`;

    a.click();

    URL.revokeObjectURL(url);

    toast.success("Downloaded!");
  }

  return (
    <div className="mt-10 bg-white rounded-3xl shadow-xl border overflow-hidden">

      <div className="bg-gradient-to-r from-blue-700 to-indigo-700 px-10 py-8 flex flex-col md:flex-row justify-between gap-5">

        <div>

          <h2 className="text-4xl font-bold text-white">
            {title}
          </h2>

          {subtitle && (
            <p className="text-blue-100 mt-2">
              {subtitle}
            </p>
          )}

        </div>

        <div className="flex gap-4">

          <button
            onClick={copyReport}
            className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold hover:bg-blue-50"
          >
            📋 Copy
          </button>


        </div>

      </div>

      <div className="p-10">

        <div
          className="
            prose
            prose-lg
            max-w-none

            prose-headings:text-blue-700
            prose-headings:font-bold

            prose-strong:text-black

            prose-ul:list-disc
            prose-ol:list-decimal

            prose-table:border
            prose-table:w-full

            prose-th:bg-slate-100

            prose-hr:my-8
          "
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
        </div>

      </div>

    </div>
  );
}