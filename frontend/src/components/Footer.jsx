export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-16">

      <div className="max-w-7xl mx-auto px-6">

        <div className="grid md:grid-cols-3 gap-12">

          <div>

            <h2 className="text-3xl font-bold text-white">
              EduBridgeAI
            </h2>

            <p className="mt-5 leading-8">
              AI-powered college admission guidance for ambitious students.
            </p>

          </div>

          <div>

            <h3 className="text-xl font-bold text-white mb-4">
              Features
            </h3>

            <ul className="space-y-3">
              <li>Essay Reviewer</li>
              <li>Resume Analyzer</li>
              <li>Scholarship Finder</li>
              <li>University Compare</li>
              <li>Interview Coach</li>
            </ul>

          </div>

          <div>

            <h3 className="text-xl font-bold text-white mb-4">
              Contact
            </h3>

            <p>Email: support@edubridgeai.com</p>
            <p className="mt-3">
              Built with ❤️ using React, Firebase and Gemini AI.
            </p>

          </div>

        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center">

          © 2026 EduBridgeAI. All rights reserved.

        </div>

      </div>

    </footer>
  );
}