export default function Modal({
  open,
  children,
  onClose,
}) {

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-center z-50">

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl p-8 max-w-lg w-full relative">

        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-2xl"
        >
          ×
        </button>

        {children}

      </div>

    </div>
  );
}