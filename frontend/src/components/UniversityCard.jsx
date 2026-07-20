export default function UniversityCard({ university }) {
  return (
    <div className="bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition">

      <h2 className="text-2xl font-bold text-blue-700 mb-3">
        {university.name}
      </h2>

      <p>
        <strong>Category:</strong> {university.category}
      </p>

      <p>
        <strong>Admission Chance:</strong> {university.chance}
      </p>

      <p>
        <strong>Tuition:</strong> {university.tuition}
      </p>

      <p>
        <strong>Scholarship:</strong> {university.scholarship}
      </p>

      <p className="mt-3 text-gray-700">
        {university.reason}
      </p>

    </div>
  );
}