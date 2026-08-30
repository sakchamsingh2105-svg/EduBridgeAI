import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-black text-slate-400">
      <div className="mx-auto max-w-7xl px-8 py-20">

        <div className="grid gap-16 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <h2 className="text-3xl font-black text-white">
              EduBridgeAI
            </h2>

            <p className="mt-6 leading-8">
              AI-powered college admission platform helping students build
              stronger applications and achieve their dream university.
            </p>
          </div>

          {/* Features */}
          <div>
            <h3 className="mb-6 text-xl font-bold text-white">
              Features
            </h3>

            <ul className="space-y-4">
              <li>AI Essay Reviewer</li>
              <li>Resume Analyzer</li>
              <li>Scholarship Finder</li>
              <li>Interview Coach</li>
              <li>University Compare</li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-6 text-xl font-bold text-white">
              Company
            </h3>

            <ul className="space-y-4">

              {/* About */}
              <li>
  <a
    href="/#about"
    onClick={(e) => {
      e.preventDefault();

      if (window.location.pathname === "/") {
        document
          .getElementById("about")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      } else {
        window.location.href = "/#about";
      }
    }}
    className="transition hover:text-cyan-400"
  >
    About
  </a>
</li>

              {/* Privacy Policy */}
              <li>
                <Link
                  to="/privacy"
                  className="transition hover:text-cyan-400"
                >
                  Privacy Policy
                </Link>
              </li>

              {/* Terms of Service */}
              <li>
                <Link
                  to="/terms"
                  className="transition hover:text-cyan-400"
                >
                  Terms of Service
                </Link>
              </li>

              {/* Contact */}
              <li>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=edubridgeai26@gmail.com&su=EduBridgeAI%20Support"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-cyan-400"
                >
                  Contact
                </a>
              </li>

            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="mb-6 text-xl font-bold text-white">
              Connect
            </h3>

            <div className="space-y-5">

              {/* EMAIL */}

              <div>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=edubridgeai26@gmail.com&su=EduBridgeAI%20Support"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-cyan-400"
                >
                  📧 edubridgeai26@gmail.com
                </a>
              </div>

              <div className="flex gap-4">

                {/* GitHub */}

                <a
                  href="https://github.com/sakchamkumar/EduBridgeAI"
                  target="_blank"
                  rel="noreferrer"
                  className="
                    rounded-xl
                    bg-white/5
                    px-5
                    py-3
                    text-white
                    transition
                    hover:bg-cyan-500
                  "
                >
                  GitHub
                </a>

                {/* LinkedIn - unchanged */}

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="
                    rounded-xl
                    bg-white/5
                    px-5
                    py-3
                    text-white
                    transition
                    hover:bg-cyan-500
                  "
                >
                  LinkedIn
                </a>

              </div>

            </div>
          </div>

        </div>

        {/* Bottom */}

        <div className="mt-20 flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-10 lg:flex-row">

          <p>
            © {new Date().getFullYear()} EduBridgeAI. All rights reserved.
          </p>

          <button
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="
              rounded-full
              bg-white/5
              px-5
              py-3
              text-white
              transition
              hover:bg-cyan-500
            "
          >
            ↑ Back to Top
          </button>

        </div>

      </div>
    </footer>
  );
}