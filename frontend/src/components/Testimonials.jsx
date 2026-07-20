export default function Testimonials() {
  const testimonials = [
    {
      name: "Aarav Sharma",
      university: "Stanford University",
      text:
        "EduBridgeAI completely changed my application strategy. The essay feedback and university recommendations helped me submit much stronger applications.",
      avatar: "👨‍🎓",
    },
    {
      name: "Emily Johnson",
      university: "University of Michigan",
      text:
        "The scholarship finder saved me hours of research. Everything I needed was available in one place.",
      avatar: "👩‍🎓",
    },
    {
      name: "Rohan Patel",
      university: "Georgia Tech",
      text:
        "The AI interview coach gave me realistic practice sessions. I felt much more confident during my admission interview.",
      avatar: "🧑‍💻",
    },
  ];

  return (
    <section className="py-24 bg-white">

      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16">

          <h2 className="text-5xl font-bold">
            What Students Say
          </h2>

          <p className="text-gray-600 text-xl mt-5">
            Thousands of students trust EduBridgeAI to improve their applications.
          </p>

        </div>

        <div className="grid lg:grid-cols-3 gap-8">

          {testimonials.map((item, index) => (

            <div
              key={index}
              className="bg-slate-50 rounded-3xl shadow-lg p-8 hover:shadow-2xl transition"
            >

              <div className="text-6xl">
                {item.avatar}
              </div>

              <p className="mt-6 text-gray-700 leading-8 italic">
                "{item.text}"
              </p>

              <div className="mt-8">

                <h3 className="text-xl font-bold">
                  {item.name}
                </h3>

                <p className="text-blue-600">
                  {item.university}
                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}