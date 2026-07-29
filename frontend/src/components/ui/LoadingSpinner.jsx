export default function LoadingSpinner({
  message = "Loading..."
}) {
  return (
    <div className="
      fixed
      inset-0
      bg-black/40
      flex
      items-center
      justify-center
      z-50
    ">

      <div className="
        bg-white
        rounded-3xl
        p-10
        shadow-2xl
        text-center
      ">

        <div className="
          w-16
          h-16
          border-4
          border-blue-200
          border-t-blue-600
          rounded-full
          animate-spin
          mx-auto
          mb-6
        "/>

        <h2 className="text-2xl font-bold">
          {message}
        </h2>

      </div>

    </div>
  );
}