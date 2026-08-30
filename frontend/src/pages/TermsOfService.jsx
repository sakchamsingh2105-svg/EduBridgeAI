import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-300">

      <Navbar />

      <main className="px-5 pb-20 pt-32 sm:px-8 lg:px-12">

        <div className="mx-auto max-w-5xl">

          {/* =====================================================
              HEADER
          ===================================================== */}

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl sm:p-10 lg:p-12">

            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm font-bold text-cyan-300">
              📄 Terms
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Terms of Service
            </h1>

            <p className="mt-4 text-slate-400">
              These Terms explain the rules and conditions for using
              EduBridgeAI.
            </p>

            <p className="mt-3 text-sm text-slate-500">
              Last updated: August 30, 2026
            </p>

          </section>

          {/* =====================================================
              TERMS CONTENT
          ===================================================== */}

          <section className="mt-8 space-y-8">

            <TermsSection title="1. Acceptance of These Terms">

              <p>
                By accessing or using EduBridgeAI, you agree to these Terms of
                Service and to use the platform responsibly and lawfully.
              </p>

              <p>
                If you do not agree with these Terms, please do not use the
                platform.
              </p>

            </TermsSection>

            <TermsSection title="2. About EduBridgeAI">

              <p>
                EduBridgeAI is an independent AI-powered educational platform
                designed to help students navigate the college admissions
                process.
              </p>

              <p>
                The platform may provide tools for university discovery,
                scholarship research, essay feedback, resume analysis,
                interview preparation, admission planning, and related
                educational purposes.
              </p>

              <p>
                EduBridgeAI is not a university, admissions office,
                scholarship organization, educational institution, immigration
                service, financial institution, or legal service.
              </p>

            </TermsSection>

            <TermsSection title="3. User Accounts">

              <p>
                Some EduBridgeAI features require you to create an account.
                You are responsible for providing accurate information when
                creating and maintaining your account.
              </p>

              <p>
                You are responsible for keeping your login credentials and
                authentication methods secure and for activities conducted
                through your account.
              </p>

              <p>
                You should not share your password, authentication codes, or
                other security credentials with another person.
              </p>

              <p>
                If you believe that your account has been accessed without
                authorization, you should contact EduBridgeAI and take
                appropriate steps to secure your account.
              </p>

            </TermsSection>

            <TermsSection title="4. Acceptable Use">

              <p>
                You agree to use EduBridgeAI only for lawful and legitimate
                educational purposes.
              </p>

              <p>
                You must not use the platform to:
              </p>

              <ul className="list-disc space-y-2 pl-6">

                <li>
                  violate applicable laws or regulations;
                </li>

                <li>
                  impersonate another person or organization;
                </li>

                <li>
                  attempt to gain unauthorized access to accounts, systems,
                  databases, or services;
                </li>

                <li>
                  interfere with the operation or security of the platform;
                </li>

                <li>
                  distribute malicious code, malware, or harmful material;
                </li>

                <li>
                  abuse, overload, scrape, or attack the platform or its
                  services; or
                </li>

                <li>
                  use EduBridgeAI for fraudulent or deceptive purposes.
                </li>

              </ul>

            </TermsSection>

            <TermsSection title="5. User-Submitted Content">

              <p>
                EduBridgeAI allows users to submit information such as academic
                profiles, essays, resumes, extracurricular activities,
                university preferences, and application-planning information.
              </p>

              <p>
                You are responsible for ensuring that information you submit is
                accurate, lawful, and appropriate for the feature you are
                using.
              </p>

              <p>
                You should not submit passwords, financial account credentials,
                government identification numbers, or other highly sensitive
                information unless it is specifically required by the
                platform.
              </p>

              <p>
                You retain responsibility for the content you submit and for
                ensuring that you have the necessary rights to submit it.
              </p>

            </TermsSection>

            <TermsSection title="6. AI-Generated Information">

              <p>
                EduBridgeAI uses artificial intelligence to generate
                educational and application-related information.
              </p>

              <p>
                AI-generated information may be incomplete, inaccurate,
                outdated, or inappropriate for a particular situation.
              </p>

              <p>
                AI output should be treated as informational guidance and not
                as a guaranteed or authoritative decision.
              </p>

              <p>
                You are responsible for reviewing and independently verifying
                important information before relying on it.
              </p>

            </TermsSection>

            <TermsSection title="7. University and Admission Information">

              <p>
                University recommendations, admission-related guidance,
                acceptance-rate information, deadlines, application
                requirements, and other university information provided by
                EduBridgeAI are intended for educational and informational
                purposes.
              </p>

              <p>
                Information can change over time. You should verify important
                requirements, deadlines, costs, eligibility criteria, and
                application instructions directly with the relevant
                university or official organization.
              </p>

              <p>
                EduBridgeAI does not guarantee admission to any university.
              </p>

            </TermsSection>

            <TermsSection title="8. Scholarship and Financial Aid Information">

              <p>
                EduBridgeAI may provide scholarship and financial-aid
                recommendations based on information supplied by the user and
                information available to the platform.
              </p>

              <p>
                Scholarship availability, eligibility criteria, deadlines,
                award amounts, and application requirements may change.
              </p>

              <p>
                Users must verify scholarship and financial-aid information
                with the official scholarship provider, university, or other
                relevant organization before applying or making financial
                decisions.
              </p>

              <p>
                EduBridgeAI does not guarantee that a user will qualify for,
                receive, or be awarded any scholarship or financial aid.
              </p>

            </TermsSection>

            <TermsSection title="9. Application and Interview Guidance">

              <p>
                EduBridgeAI may provide essay feedback, resume analysis,
                interview preparation, and admission planning.
              </p>

              <p>
                These tools are intended to assist students with preparation
                and organization. They do not replace professional admissions
                counseling or the instructions of a university or application
                organization.
              </p>

              <p>
                EduBridgeAI does not guarantee that using any particular tool
                will improve an application or result in admission.
              </p>

            </TermsSection>

            <TermsSection title="10. Intellectual Property">

              <p>
                Unless otherwise stated, the EduBridgeAI name, branding,
                interface, software, visual design, original text, graphics,
                and platform features are owned by or licensed to EduBridgeAI.
              </p>

              <p>
                You may use the platform for its intended educational purposes,
                but you may not copy, reproduce, distribute, modify, reverse
                engineer, or commercially exploit the platform or its
                proprietary components without appropriate authorization.
              </p>

              <p>
                Third-party names, trademarks, logos, university names, and
                other third-party materials belong to their respective owners.
              </p>

            </TermsSection>

            <TermsSection title="11. User Content and Platform Improvement">

              <p>
                EduBridgeAI may process information submitted by users when
                necessary to provide the requested platform functionality.
              </p>

              <p>
                EduBridgeAI may also use aggregated or otherwise appropriately
                processed platform information to understand usage,
                troubleshoot problems, maintain the service, and improve the
                platform.
              </p>

              <p>
                EduBridgeAI does not intentionally sell users' personal
                information to third parties.
              </p>

            </TermsSection>

            <TermsSection title="12. Third-Party Services">

              <p>
                EduBridgeAI relies on third-party services and infrastructure
                to operate certain parts of the platform, which may include
                authentication, database, hosting, analytics, communication,
                and artificial-intelligence services.
              </p>

              <p>
                Use of third-party services may also be subject to those
                providers' own terms and policies.
              </p>

              <p>
                EduBridgeAI is not responsible for the independent operation,
                content, policies, or availability of third-party websites and
                services.
              </p>

            </TermsSection>

            <TermsSection title="13. External Links">

              <p>
                EduBridgeAI may provide links to official university websites,
                scholarship providers, educational resources, or other
                external websites.
              </p>

              <p>
                External links are provided for convenience and informational
                purposes. EduBridgeAI does not control external websites and
                does not guarantee the accuracy or availability of their
                content.
              </p>

            </TermsSection>

            <TermsSection title="14. Service Availability">

              <p>
                EduBridgeAI is provided on an evolving basis and may be
                modified, interrupted, suspended, or unavailable from time to
                time due to maintenance, updates, technical problems, or other
                circumstances.
              </p>

              <p>
                EduBridgeAI does not guarantee that the platform will always be
                available, uninterrupted, secure, or error-free.
              </p>

            </TermsSection>

            <TermsSection title="15. Account Suspension or Termination">

              <p>
                EduBridgeAI may restrict, suspend, or terminate access to an
                account when reasonably necessary, including when a user
                violates these Terms, abuses the platform, attempts to
                compromise platform security, or uses the service unlawfully.
              </p>

              <p>
                Users may stop using the platform at any time.
              </p>

            </TermsSection>

            <TermsSection title="16. No Guarantees">

              <p>
                EduBridgeAI does not guarantee admission to any university,
                receipt of scholarships, financial aid, improvement in
                application outcomes, interview performance, or any other
                specific result.
              </p>

              <p>
                Admission decisions are made independently by universities and
                other organizations.
              </p>

            </TermsSection>

            <TermsSection title="17. Disclaimer of Warranties">

              <p>
                To the extent permitted by applicable law, EduBridgeAI and its
                services are provided on an "as is" and "as available" basis.
              </p>

              <p>
                EduBridgeAI does not make guarantees regarding the accuracy,
                completeness, reliability, availability, or suitability of
                information provided through the platform.
              </p>

            </TermsSection>

            <TermsSection title="18. Limitation of Liability">

              <p>
                To the extent permitted by applicable law, EduBridgeAI and its
                operators will not be responsible for indirect, incidental,
                consequential, special, or similar losses arising from your
                use of the platform or reliance on information provided through
                it.
              </p>

              <p>
                Nothing in these Terms is intended to exclude or limit any
                liability that cannot lawfully be excluded or limited under
                applicable law.
              </p>

            </TermsSection>

            <TermsSection title="19. Privacy">

              <p>
                Your use of EduBridgeAI is also subject to the EduBridgeAI
                Privacy Policy, which explains how information associated with
                your use of the platform may be handled.
              </p>

              <p>
                You can review the Privacy Policy here:
              </p>

              <Link
                to="/privacy"
                className="inline-block font-semibold text-cyan-400 transition hover:text-cyan-300 hover:underline"
              >
                View Privacy Policy →
              </Link>

            </TermsSection>

            <TermsSection title="20. Changes to These Terms">

              <p>
                EduBridgeAI may update these Terms from time to time as the
                platform, features, or applicable requirements change.
              </p>

              <p>
                Updated Terms may be posted on this page with a revised
                "Last updated" date.
              </p>

              <p>
                Continued use of the platform after an update means that you
                acknowledge the updated Terms, to the extent permitted by
                applicable law.
              </p>

            </TermsSection>

            <TermsSection title="21. Governing Law">

              <p>
                These Terms are intended to be interpreted in accordance with
                applicable law. Any governing-law or jurisdiction provision
                should be finalized based on where EduBridgeAI is operated and
                the locations of its users.
              </p>

              <p>
                Because EduBridgeAI may be used by students in different
                jurisdictions, local mandatory consumer and data-protection
                rights may apply regardless of this provision.
              </p>

            </TermsSection>

            <TermsSection title="22. Contact">

              <p>
                If you have questions about these Terms or need support, you
                can contact EduBridgeAI at:
              </p>

              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=edubridgeai26@gmail.com&su=EduBridgeAI%20Terms%20Question"
                target="_blank"
                rel="noreferrer"
                className="inline-block font-semibold text-cyan-400 transition hover:text-cyan-300 hover:underline"
              >
                edubridgeai26@gmail.com
              </a>

            </TermsSection>

          </section>

          {/* =====================================================
              NAVIGATION
          ===================================================== */}

          <div className="mt-10 flex flex-wrap gap-4">

            <Link
              to="/"
              className="rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 px-6 py-3 font-bold text-white shadow-lg transition hover:scale-105"
            >
              ← Back to Home
            </Link>

            <Link
              to="/privacy"
              className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-bold text-white transition hover:bg-white/10"
            >
              Privacy Policy →
            </Link>

          </div>

        </div>

      </main>

      <Footer />

    </div>
  );
}

// ============================================================
// TERMS SECTION
// ============================================================

function TermsSection({
  title,
  children,
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-7 shadow-lg backdrop-blur-xl sm:p-8">

      <h2 className="text-2xl font-bold text-white">
        {title}
      </h2>

      <div className="mt-4 space-y-4 leading-8 text-slate-400">
        {children}
      </div>

    </section>
  );
}