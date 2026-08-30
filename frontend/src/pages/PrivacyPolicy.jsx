import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function PrivacyPolicy() {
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
              🔐 Privacy
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-5xl">
              Privacy Policy
            </h1>

            <p className="mt-4 max-w-3xl leading-8 text-slate-400">
              This Privacy Policy explains how EduBridgeAI collects, uses,
              stores, and processes information when you create an account
              or use the EduBridgeAI platform.
            </p>

            <p className="mt-3 text-sm text-slate-500">
              Last updated: August 30, 2026
            </p>

          </section>

          {/* =====================================================
              POLICY CONTENT
          ===================================================== */}

          <section className="mt-8 space-y-8">

            {/* ===================================================
                1. OVERVIEW
            =================================================== */}

            <PolicySection title="1. Overview">

              <p>
                EduBridgeAI is an independent AI-powered educational platform
                designed to help students organize, prepare for, and navigate
                the college admissions process.
              </p>

              <p>
                The platform may provide tools for university discovery,
                scholarship research, essay feedback, resume analysis,
                interview preparation, admission planning, application
                tracking, and related educational purposes.
              </p>

              <p>
                This Privacy Policy explains what information may be processed
                through these features and how that information may be used.
              </p>

            </PolicySection>

            {/* ===================================================
                2. INFORMATION WE COLLECT
            =================================================== */}

            <PolicySection title="2. Information You Provide">

              <p>
                Depending on the features you use, EduBridgeAI may process
                information that you choose to provide, including:
              </p>

              <ul className="list-disc space-y-2 pl-6">

                <li>
                  your name;
                </li>

                <li>
                  email address and account information;
                </li>

                <li>
                  phone number, where provided;
                </li>

                <li>
                  country and study location;
                </li>

                <li>
                  school and education information;
                </li>

                <li>
                  class year and graduation year;
                </li>

                <li>
                  academic percentages, GPA, and test scores;
                </li>

                <li>
                  intended major and university preferences;
                </li>

                <li>
                  extracurricular activities and personal interests;
                </li>

                <li>
                  essays and essay-review information;
                </li>

                <li>
                  resume information and uploaded resumes;
                </li>

                <li>
                  interview responses and interview-related information;
                </li>

                <li>
                  university applications and application-planning information;
                  and
                </li>

                <li>
                  other information that you voluntarily enter into the
                  platform.
                </li>

              </ul>

              <p>
                You should only provide information that is reasonably
                necessary for using a particular EduBridgeAI feature.
              </p>

              <p>
                You should not submit passwords, payment-card numbers,
                government identification numbers, authentication secrets, or
                other highly sensitive information unless a feature explicitly
                requires it.
              </p>

            </PolicySection>

            {/* ===================================================
                3. AUTHENTICATION
            =================================================== */}

            <PolicySection title="3. Account and Authentication Information">

              <p>
                EduBridgeAI uses Firebase Authentication to support account
                registration and sign-in.
              </p>

              <p>
                Depending on how you sign in, authentication may involve email
                and password credentials or third-party authentication
                services such as Google sign-in.
              </p>

              <p>
                EduBridgeAI may also support email verification and
                authenticator-based two-factor authentication to improve
                account security.
              </p>

              <p>
                Authentication providers may process information according to
                their own privacy policies and terms.
              </p>

            </PolicySection>

            {/* ===================================================
                4. PROFILE DATA
            =================================================== */}

            <PolicySection title="4. Student Profile Information">

              <p>
                Information entered into your EduBridgeAI profile may be used
                to personalize features and recommendations.
              </p>

              <p>
                For example, your academic information, intended major,
                university preferences, extracurricular activities, and
                financial preferences may be used when generating university,
                scholarship, or admission-planning guidance.
              </p>

              <p>
                You are responsible for ensuring that information in your
                profile is accurate and appropriate for the purpose for which
                you provide it.
              </p>

            </PolicySection>

            {/* ===================================================
                5. ESSAYS
            =================================================== */}

            <PolicySection title="5. Essays and Application Writing">

              <p>
                When you submit an essay to an EduBridgeAI essay-review
                feature, the submitted content may be processed to generate
                feedback about areas such as writing quality, storytelling,
                authenticity, structure, and application impact.
              </p>

              <p>
                Essay reviews may be saved to your account so that you can
                access previous analyses and review your progress.
              </p>

            </PolicySection>

            {/* ===================================================
                6. RESUMES
            =================================================== */}

            <PolicySection title="6. Resumes and Documents">

              <p>
                When you upload a resume or similar document to an EduBridgeAI
                feature, the document may be temporarily processed to extract
                information needed to perform the requested analysis.
              </p>

              <p>
                Resume-analysis results may be saved to your account so that
                you can review previous analyses.
              </p>

              <p>
                Uploaded documents may also be temporarily stored as required
                for technical processing before being deleted or otherwise
                handled according to the platform's implementation.
              </p>

              <p>
                You should avoid uploading information that is unnecessary for
                the requested analysis.
              </p>

            </PolicySection>

            {/* ===================================================
                7. INTERVIEW DATA
            =================================================== */}

            <PolicySection title="7. Interview and Voice Features">

              <p>
                EduBridgeAI may provide interview-preparation and voice-based
                interview features.
              </p>

              <p>
                Information entered or spoken while using these features may
                be processed to generate interview questions, analyze
                responses, provide feedback, or create interview reports.
              </p>

              <p>
                You should avoid voluntarily providing highly sensitive
                information during an interview session that is unrelated to
                your application preparation.
              </p>

            </PolicySection>

            {/* ===================================================
                8. SAVED CONTENT
            =================================================== */}

            <PolicySection title="8. Saved Recommendations and Application Data">

              <p>
                EduBridgeAI may allow you to save information such as
                universities, scholarships, application plans, interviews,
                recommendations, and other generated results.
              </p>

              <p>
                Saved information is associated with your account so that you
                can access it again when using the platform.
              </p>

            </PolicySection>

            {/* ===================================================
                9. AI PROCESSING
            =================================================== */}

            <PolicySection title="9. Artificial Intelligence Processing">

              <p>
                Some EduBridgeAI features use artificial-intelligence services
                to process information and generate responses.
              </p>

              <p>
                Information submitted to an AI-powered feature may therefore be
                transmitted to or processed by AI infrastructure used to
                provide that feature.
              </p>

              <p>
                AI-generated outputs may be incomplete, inaccurate, or
                outdated. The platform does not guarantee that AI-generated
                information is correct or suitable for a particular
                application decision.
              </p>

            </PolicySection>

            {/* ===================================================
                10. HOW WE USE INFORMATION
            =================================================== */}

            <PolicySection title="10. How EduBridgeAI Uses Information">

              <p>
                Information processed through EduBridgeAI may be used to:
              </p>

              <ul className="list-disc space-y-2 pl-6">

                <li>
                  create and maintain your account;
                </li>

                <li>
                  authenticate you and protect account security;
                </li>

                <li>
                  provide requested platform functionality;
                </li>

                <li>
                  personalize university and scholarship recommendations;
                </li>

                <li>
                  analyze essays and resumes;
                </li>

                <li>
                  provide interview preparation and feedback;
                </li>

                <li>
                  generate admission action plans;
                </li>

                <li>
                  store your previous results and saved information;
                </li>

                <li>
                  send important service-related notifications;
                </li>

                <li>
                  troubleshoot errors and maintain the platform;
                </li>

                <li>
                  improve platform functionality and user experience; and
                </li>

                <li>
                  protect the security and integrity of the service.
                </li>

              </ul>

            </PolicySection>

            {/* ===================================================
                11. NOTIFICATIONS
            =================================================== */}

            <PolicySection title="11. Notifications">

              <p>
                EduBridgeAI may create account-related or feature-related
                notifications, such as notifications indicating that an essay
                review, resume analysis, scholarship search, interview
                analysis, university comparison, or admission plan has been
                completed.
              </p>

              <p>
                These notifications are intended to help you keep track of
                activity within your EduBridgeAI account.
              </p>

            </PolicySection>

            {/* ===================================================
                12. AGGREGATED STATISTICS
            =================================================== */}

            <PolicySection title="12. Aggregated Platform Statistics">

              <p>
                EduBridgeAI may calculate aggregate statistics about platform
                usage, such as the number of registered students or the number
                of completed AI analyses.
              </p>

              <p>
                Public statistics are intended to display aggregate usage
                information and are not intended to expose individual student
                records, names, email addresses, Firebase user IDs, essays,
                resumes, or other private account information.
              </p>

            </PolicySection>

            {/* ===================================================
                13. DATA STORAGE
            =================================================== */}

            <PolicySection title="13. Data Storage">

              <p>
                EduBridgeAI uses Firebase and related infrastructure to store
                and manage account information, profile information, saved
                results, and other data required to operate the platform.
              </p>

              <p>
                Data may be stored in databases or systems operated by
                third-party infrastructure providers used by EduBridgeAI.
              </p>

            </PolicySection>

            {/* ===================================================
                14. DATA RETENTION
            =================================================== */}

            <PolicySection title="14. Data Retention">

              <p>
                EduBridgeAI generally retains account and saved-content
                information for as long as reasonably necessary to provide
                the relevant platform functionality or maintain your account.
              </p>

              <p>
                Some information may remain available until you delete it,
                delete your account, or request that it be removed, subject to
                technical, legal, security, or legitimate operational
                requirements.
              </p>

              <p>
                Temporary technical files may be retained only for as long as
                reasonably necessary to complete the relevant processing.
              </p>

            </PolicySection>

            {/* ===================================================
                15. DELETION
            =================================================== */}

            <PolicySection title="15. Account and Data Deletion">

              <p>
                You may contact EduBridgeAI if you want assistance with
                deleting your account or information associated with your
                account.
              </p>

              <p>
                Certain information may need to be retained where required for
                security, fraud prevention, legal compliance, dispute
                resolution, or other legitimate operational purposes.
              </p>

              <p>
                Requests for deletion will be handled subject to applicable
                law and the technical capabilities of the service.
              </p>

            </PolicySection>

            {/* ===================================================
                16. SHARING
            =================================================== */}

            <PolicySection title="16. Information Sharing">

              <p>
                EduBridgeAI does not intentionally sell your personal
                information to third parties.
              </p>

              <p>
                Information may be processed by service providers when
                necessary to operate the platform.
              </p>

              <p>
                Such providers may include services used for authentication,
                databases, hosting, artificial intelligence, communication,
                security, or other technical infrastructure.
              </p>

            </PolicySection>

            {/* ===================================================
                17. THIRD-PARTY SERVICES
            =================================================== */}

            <PolicySection title="17. Third-Party Services">

              <p>
                EduBridgeAI may use third-party services, including Firebase,
                Google services, AI services, hosting providers, or other
                infrastructure necessary to operate the application.
              </p>

              <p>
                Third-party providers may process information according to
                their own privacy policies, terms, and security practices.
              </p>

              <p>
                EduBridgeAI does not control the privacy practices of
                independent third-party services.
              </p>

            </PolicySection>

            {/* ===================================================
                18. EXTERNAL LINKS
            =================================================== */}

            <PolicySection title="18. External Websites and Links">

              <p>
                EduBridgeAI may provide links to official university websites,
                scholarship providers, educational resources, GitHub, social
                networks, or other third-party websites.
              </p>

              <p>
                Visiting an external website is subject to that website's own
                policies and terms.
              </p>

              <p>
                EduBridgeAI is not responsible for the privacy practices or
                content of external websites.
              </p>

            </PolicySection>

            {/* ===================================================
                19. INTERNATIONAL USERS
            =================================================== */}

            <PolicySection title="19. International Users">

              <p>
                EduBridgeAI may be accessible to students located in different
                countries.
              </p>

              <p>
                Depending on where you are located and which features you use,
                your information may be processed by infrastructure or service
                providers located in countries other than your own.
              </p>

              <p>
                Applicable privacy rights and requirements may differ depending
                on your location.
              </p>

            </PolicySection>

            {/* ===================================================
                20. CHILDREN AND STUDENTS
            =================================================== */}

            <PolicySection title="20. Children and Student Users">

              <p>
                EduBridgeAI is designed as an educational platform for
                students and prospective college applicants.
              </p>

              <p>
                Users should have the appropriate authorization and legal
                capacity to create and use an account under the laws applicable
                to them.
              </p>

              <p>
                Parents or guardians should supervise younger users where
                appropriate.
              </p>

              <p>
                EduBridgeAI does not intentionally request highly sensitive
                information from users when that information is unnecessary
                for a feature.
              </p>

            </PolicySection>

            {/* ===================================================
                21. SECURITY
            =================================================== */}

            <PolicySection title="21. Security">

              <p>
                EduBridgeAI takes reasonable technical and organizational
                measures to protect information used by the platform.
              </p>

              <p>
                These measures may include authentication controls, database
                access controls, secure infrastructure, and account security
                features such as email verification and two-factor
                authentication.
              </p>

              <p>
                However, no internet-connected service can guarantee absolute
                security.
              </p>

              <p>
                Users are responsible for protecting their passwords,
                authentication codes, and other account credentials.
              </p>

            </PolicySection>

            {/* ===================================================
                22. USER RESPONSIBILITY
            =================================================== */}

            <PolicySection title="22. Your Responsibility">

              <p>
                You are responsible for the information you choose to submit to
                EduBridgeAI.
              </p>

              <p>
                You should review information before submitting it and avoid
                providing sensitive information that is not needed for the
                requested feature.
              </p>

              <p>
                You are also responsible for maintaining the confidentiality
                of your login credentials and authentication methods.
              </p>

            </PolicySection>

            {/* ===================================================
                23. ADMISSION INFORMATION
            =================================================== */}

            <PolicySection title="23. Admission and Scholarship Information">

              <p>
                EduBridgeAI may provide university, admissions, scholarship,
                financial-aid, and application guidance based on information
                provided by users and information available to the platform.
              </p>

              <p>
                This information may change over time, and AI-generated results
                may contain inaccuracies.
              </p>

              <p>
                Users should independently verify important information with
                the relevant university, scholarship provider, or official
                organization.
              </p>

            </PolicySection>

            {/* ===================================================
                24. CHANGES
            =================================================== */}

            <PolicySection title="24. Changes to This Privacy Policy">

              <p>
                EduBridgeAI may update this Privacy Policy when the platform,
                features, technology, or applicable requirements change.
              </p>

              <p>
                Updated versions may be published on this page with a revised
                "Last updated" date.
              </p>

            </PolicySection>

            {/* ===================================================
                25. CONTACT
            =================================================== */}

            <PolicySection title="25. Contact Us">

              <p>
                If you have questions about this Privacy Policy or how
                information is handled by EduBridgeAI, you can contact us at:
              </p>

              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=edubridgeai26@gmail.com&su=EduBridgeAI%20Privacy%20Question"
                target="_blank"
                rel="noreferrer"
                className="inline-block font-semibold text-cyan-400 transition hover:text-cyan-300 hover:underline"
              >
                edubridgeai26@gmail.com
              </a>

            </PolicySection>

          </section>

          {/* =====================================================
              BOTTOM NAVIGATION
          ===================================================== */}

          <div className="mt-10 flex flex-wrap gap-4">

            <Link
              to="/"
              className="
                rounded-2xl
                bg-gradient-to-r
                from-cyan-500
                via-blue-600
                to-violet-600
                px-6
                py-3
                font-bold
                text-white
                shadow-lg
                transition
                hover:scale-105
              "
            >
              ← Back to Home
            </Link>

            <Link
              to="/terms"
              className="
                rounded-2xl
                border
                border-white/10
                bg-white/5
                px-6
                py-3
                font-bold
                text-white
                transition
                hover:bg-white/10
              "
            >
              Terms of Service →
            </Link>

          </div>

        </div>

      </main>

      <Footer />

    </div>
  );
}

// ============================================================
// POLICY SECTION
// ============================================================

function PolicySection({
  title,
  children,
}) {
  return (
    <section
      className="
        rounded-3xl
        border
        border-white/10
        bg-white/5
        p-7
        shadow-lg
        backdrop-blur-xl
        sm:p-8
      "
    >

      <h2 className="text-2xl font-bold text-white">
        {title}
      </h2>

      <div className="mt-4 space-y-4 leading-8 text-slate-400">
        {children}
      </div>

    </section>
  );
}