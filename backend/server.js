const express = require("express");

const cors = require("cors");

const dotenv = require("dotenv");

// ============================================================
// ENVIRONMENT
// ============================================================

dotenv.config();

// ============================================================
// FIREBASE ADMIN SDK
// ============================================================

const {
  initializeApp,
  cert,
} = require("firebase-admin/app");

const {
  getFirestore,
  FieldValue,
} = require("firebase-admin/firestore");

let firebaseAdminReady =
  false;

let firestore = null;

// ============================================================
// VERIFIED PLATFORM STATISTICS
// ============================================================
//
// The College Recommendation engine currently uses a verified
// university database containing 27 universities.
//
// This number represents the current verified university
// recommendation catalog, not the number of universities
// "partnered with" EduBridgeAI.
// ============================================================

const VERIFIED_UNIVERSITY_COUNT = 27;

// ============================================================
// INITIALIZE FIREBASE ADMIN
// ============================================================

try {
  console.log(
    "===================================="
  );

  console.log(
    "🔥 Initializing Firebase Admin..."
  );

  console.log(
    "===================================="
  );

  const {
    FIREBASE_PROJECT_ID,
    FIREBASE_CLIENT_EMAIL,
    FIREBASE_PRIVATE_KEY,
  } = process.env;

  // ----------------------------------------------------------
  // VALIDATE FIREBASE ENVIRONMENT VARIABLES
  // ----------------------------------------------------------

  if (
    !FIREBASE_PROJECT_ID ||
    !FIREBASE_CLIENT_EMAIL ||
    !FIREBASE_PRIVATE_KEY
  ) {
    throw new Error(
      "Firebase Admin environment variables are missing. Required: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY."
    );
  }

  console.log(
    `Firebase project: ${FIREBASE_PROJECT_ID}`
  );

  // ----------------------------------------------------------
  // INITIALIZE FIREBASE ADMIN
  // ----------------------------------------------------------

  initializeApp({
    credential: cert({
      projectId:
        FIREBASE_PROJECT_ID,

      clientEmail:
        FIREBASE_CLIENT_EMAIL,

      // Render/environment variables store newline characters
      // as \\n, so convert them back to actual line breaks.
      privateKey:
        FIREBASE_PRIVATE_KEY.replace(
          /\\n/g,
          "\n"
        ),
    }),
  });

  // ----------------------------------------------------------
  // FIRESTORE
  // ----------------------------------------------------------

  firestore =
    getFirestore();

  firebaseAdminReady =
    true;

  console.log(
    "===================================="
  );

  console.log(
    "🔥 Firebase Admin Initialized"
  );

  console.log(
    "🔥 Firestore Initialized"
  );

  console.log(
    "===================================="
  );

} catch (error) {
  firebaseAdminReady =
    false;

  console.error(
    "===================================="
  );

  console.error(
    "❌ Firebase Admin Initialization Failed"
  );

  console.error(
    "===================================="
  );

  console.error(
    error.message
  );

  console.error(
    "===================================="
  );
}

// ============================================================
// EXPRESS APP
// ============================================================

const app =
  express();

// ============================================================
// RENDER / PROXY CONFIGURATION
// ============================================================
//
// Render runs the application behind a proxy.
// This allows Express to correctly understand HTTPS requests.

app.set(
  "trust proxy",
  1
);

// ============================================================
// CONFIGURATION
// ============================================================

const PORT =
  process.env.PORT || 5000;

const NODE_ENV =
  process.env.NODE_ENV ||
  "development";

// ============================================================
// FRONTEND URL
// ============================================================

const frontendUrl =
  process.env.FRONTEND_URL ||
  "";

// ============================================================
// CORS
// ============================================================
//
// Development:
//   If FRONTEND_URL is not configured, requests are allowed.
//
// Production:
//   FRONTEND_URL must contain the deployed frontend URL.
//
// ============================================================

app.use(
  cors({
    origin:
      function (
        origin,
        callback
      ) {

        // ------------------------------------------------------
        // Requests without an Origin header
        // ------------------------------------------------------

        //
        // Useful for:
        // - Render health checks
        // - server-to-server requests
        // - direct API testing
        //

        if (!origin) {
          return callback(
            null,
            true
          );
        }

        // ------------------------------------------------------
        // Development mode
        // ------------------------------------------------------

        if (
          NODE_ENV !==
            "production" &&
          !frontendUrl
        ) {
          return callback(
            null,
            true
          );
        }

        // ------------------------------------------------------
        // Allow configured frontend
        // ------------------------------------------------------

        if (
          frontendUrl &&
          origin ===
            frontendUrl
        ) {
          return callback(
            null,
            true
          );
        }

        // ------------------------------------------------------
        // Reject unknown origins
        // ------------------------------------------------------

        console.warn(
          `❌ CORS rejected origin: ${origin}`
        );

        return callback(
          new Error(
            "Not allowed by EduBridgeAI CORS policy."
          )
        );
      },

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],

    credentials: true,

    optionsSuccessStatus:
      204,
  })
);

// ============================================================
// BODY PARSING
// ============================================================

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

// ============================================================
// REQUEST LOGGER
// ============================================================

app.use(
  (
    req,
    res,
    next
  ) => {

    const startedAt =
      Date.now();

    console.log(
      `➡️ ${req.method} ${req.originalUrl}`
    );

    res.on(
      "finish",
      () => {

        const duration =
          Date.now() -
          startedAt;

        console.log(
          `⬅️ ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`
        );
      }
    );

    next();
  }
);

// ============================================================
// ROOT HEALTH CHECK
// ============================================================

app.get(
  "/",
  (
    req,
    res
  ) => {

    res.status(
      200
    ).json({
      success: true,

      message:
        "EduBridgeAI Backend Running 🚀",

      version:
        "1.0.0",

      environment:
        NODE_ENV,

      firebaseAdmin:
        firebaseAdminReady,

      timestamp:
        new Date().toISOString(),
    });
  }
);

// ============================================================
// HEALTH CHECK
// ============================================================

app.get(
  "/health",
  (
    req,
    res
  ) => {

    res.status(
      200
    ).json({
      success: true,

      status:
        "healthy",

      service:
        "EduBridgeAI API",

      environment:
        NODE_ENV,

      firebaseAdmin:
        firebaseAdminReady,

      timestamp:
        new Date().toISOString(),
    });
  }
);

// ============================================================
// FIREBASE STATUS
// ============================================================

app.get(
  "/firebase-status",
  (
    req,
    res
  ) => {

    res.status(
      200
    ).json({
      success: true,

      firebaseAdmin:
        firebaseAdminReady,

      firestore:
        Boolean(firestore),

      message:
        firebaseAdminReady
          ? "Firebase Admin and Firestore are connected."
          : "Firebase Admin is not connected.",
    });
  }
);

// ============================================================
// FIREBASE TEST
// ============================================================

app.get(
  "/firebase-test",
  async (
    req,
    res
  ) => {

    try {

      if (
        !firebaseAdminReady ||
        !firestore
      ) {

        return res.status(
          503
        ).json({
          success:
            false,

          firebaseAdmin:
            false,

          firestore:
            false,

          message:
            "Firebase Admin is not initialized.",
        });
      }

      const testRef =
        firestore
          .collection(
            "_system"
          )
          .doc(
            "firebaseTest"
          );

      await testRef.set(
        {
          status:
            "connected",

          testedAt:
            FieldValue.serverTimestamp(),

          source:
            "EduBridgeAI backend",
        },
        {
          merge:
            true,
        }
      );

      return res.status(
        200
      ).json({
        success:
          true,

        firebaseAdmin:
          true,

        firestore:
          true,

        message:
          "Firebase Admin and Firestore are working correctly.",
      });

    } catch (error) {

      console.error(
        "Firebase test failed:",
        error
      );

      return res.status(
        500
      ).json({
        success:
          false,

        firebaseAdmin:
          firebaseAdminReady,

        firestore:
          Boolean(
            firestore
          ),

        error:
          error.message ||
          "Firebase test failed.",
      });
    }
  }
);

// ============================================================
// PUBLIC PLATFORM STATISTICS
// ============================================================
//
// IMPORTANT:
//
// This endpoint returns ONLY aggregate numbers.
//
// It does NOT expose:
// - student names
// - email addresses
// - Firebase UIDs
// - essays
// - resumes
// - action plans
// - individual records
//
// Students:
//   Number of registered user documents in `users`.
//
// AI analyses:
//   Number of saved documents across:
//     users/{uid}/essays
//     users/{uid}/resumes
//     users/{uid}/actionPlans
//
// Firestore's server-side count aggregation is used so the
// backend receives only aggregate counts rather than downloading
// every document.
// ============================================================

app.get(
  "/public-stats",
  async (
    req,
    res
  ) => {

    try {

      console.log(
        "===================================="
      );

      console.log(
        "📊 PUBLIC PLATFORM STATS REQUEST"
      );

      console.log(
        "===================================="
      );

      // --------------------------------------------------------
      // FIREBASE CHECK
      // --------------------------------------------------------

      if (
        !firebaseAdminReady ||
        !firestore
      ) {

        return res.status(
          503
        ).json({
          success:
            false,

          error:
            "Statistics service is temporarily unavailable.",
        });
      }

      // --------------------------------------------------------
      // COUNT REGISTERED USERS
      // --------------------------------------------------------

      const usersCountPromise =
        firestore
          .collection(
            "users"
          )
          .count()
          .get();

      // --------------------------------------------------------
      // COUNT ESSAY ANALYSES
      // --------------------------------------------------------

      const essayCountPromise =
        firestore
          .collectionGroup(
            "essays"
          )
          .count()
          .get();

      // --------------------------------------------------------
      // COUNT RESUME ANALYSES
      // --------------------------------------------------------

      const resumeCountPromise =
        firestore
          .collectionGroup(
            "resumes"
          )
          .count()
          .get();

      // --------------------------------------------------------
      // COUNT ACTION PLANS
      // --------------------------------------------------------

      const actionPlanCountPromise =
        firestore
          .collectionGroup(
            "actionPlans"
          )
          .count()
          .get();

      // --------------------------------------------------------
      // RUN COUNTS IN PARALLEL
      // --------------------------------------------------------

      const [
        usersSnapshot,
        essaySnapshot,
        resumeSnapshot,
        actionPlanSnapshot,
      ] =
        await Promise.all([
          usersCountPromise,
          essayCountPromise,
          resumeCountPromise,
          actionPlanCountPromise,
        ]);

      // --------------------------------------------------------
      // EXTRACT VALUES
      // --------------------------------------------------------

      const students =
        Number(
          usersSnapshot.data()
            .count
        ) || 0;

      const essayAnalyses =
        Number(
          essaySnapshot.data()
            .count
        ) || 0;

      const resumeAnalyses =
        Number(
          resumeSnapshot.data()
            .count
        ) || 0;

      const actionPlanAnalyses =
        Number(
          actionPlanSnapshot
            .data()
            .count
        ) || 0;

      // --------------------------------------------------------
      // TOTAL AI ANALYSES
      // --------------------------------------------------------

      const aiAnalyses =
        essayAnalyses +
        resumeAnalyses +
        actionPlanAnalyses;

      // --------------------------------------------------------
      // LOG
      // --------------------------------------------------------

      console.log(
        `👥 Registered students: ${students}`
      );

      console.log(
        `📝 Essay analyses: ${essayAnalyses}`
      );

      console.log(
        `📄 Resume analyses: ${resumeAnalyses}`
      );

      console.log(
        `🗺️ Action plans: ${actionPlanAnalyses}`
      );

      console.log(
        `🤖 Total AI analyses: ${aiAnalyses}`
      );

      console.log(
        `🎓 Verified universities: ${VERIFIED_UNIVERSITY_COUNT}`
      );

      console.log(
        "===================================="
      );

      console.log(
        "✅ PUBLIC PLATFORM STATS COMPLETED"
      );

      console.log(
        "===================================="
      );

      // --------------------------------------------------------
      // RETURN ONLY AGGREGATE DATA
      // --------------------------------------------------------

      return res.status(
        200
      ).json({
        success:
          true,

        students,

        universities:
          VERIFIED_UNIVERSITY_COUNT,

        aiAnalyses,

        // Helpful breakdown for future use.
        breakdown: {
          essayAnalyses,

          resumeAnalyses,

          actionPlanAnalyses,
        },

        updatedAt:
          new Date().toISOString(),
      });

    } catch (error) {

      console.error(
        "===================================="
      );

      console.error(
        "❌ PUBLIC PLATFORM STATS ERROR"
      );

      console.error(
        "===================================="
      );

      console.error(
        error
      );

      return res.status(
        500
      ).json({
        success:
          false,

        error:
          "Unable to load platform statistics.",
      });
    }
  }
);

// ============================================================
// ROUTES
// ============================================================

const chatRoutes =
  require(
    "./routes/chat"
  );

const essayRoutes =
  require(
    "./routes/essay"
  );

const resumeRoutes =
  require(
    "./routes/resume"
  );

const collegeMatcherRoutes =
  require(
    "./routes/collegeMatcher"
  );

const actionPlanRoutes =
  require(
    "./routes/actionPlan"
  );

const admissionPredictorRoutes =
  require(
    "./routes/admissionPredictor"
  );

const collegeRecommendationRoute =
  require(
    "./routes/collegeRecommendation"
  );

const scholarshipRoutes =
  require(
    "./routes/scholarships"
  );

const scholarshipFinderRoute =
  require(
    "./routes/scholarshipFinder"
  );

const interviewCoachRoutes =
  require(
    "./routes/interviewCoach"
  );

const universityComparisonRoutes =
  require(
    "./routes/universityComparison"
  );

const voiceInterviewRoutes =
  require(
    "./routes/voiceInterview"
  );

// ============================================================
// MOUNT ROUTES
// ============================================================

app.use(
  "/chat",
  chatRoutes
);

app.use(
  "/review-essay",
  essayRoutes
);

app.use(
  "/resume-review",
  resumeRoutes
);

app.use(
  "/college-match",
  collegeMatcherRoutes
);

app.use(
  "/action-plan",
  actionPlanRoutes
);

app.use(
  "/admission-predictor",
  admissionPredictorRoutes
);

app.use(
  "/college-recommendation",
  collegeRecommendationRoute
);

app.use(
  "/scholarships",
  scholarshipRoutes
);

app.use(
  "/scholarship-finder",
  scholarshipFinderRoute
);

app.use(
  "/interview-coach",
  interviewCoachRoutes
);

app.use(
  "/voice-interview",
  voiceInterviewRoutes
);

app.use(
  "/university-comparison",
  universityComparisonRoutes
);

// ============================================================
// ROUTE REGISTRATION LOG
// ============================================================

console.log(
  "===================================="
);

console.log(
  "EduBridgeAI Routes Registered"
);

console.log(
  "===================================="
);

console.log(
  "POST /chat"
);

console.log(
  "POST /review-essay"
);

console.log(
  "POST /resume-review"
);

console.log(
  "POST /college-match"
);

console.log(
  "POST /action-plan"
);

console.log(
  "POST /admission-predictor"
);

console.log(
  "POST /college-recommendation"
);

console.log(
  "POST /scholarships"
);

console.log(
  "POST /scholarship-finder"
);

console.log(
  "POST /interview-coach"
);

console.log(
  "POST /voice-interview"
);

console.log(
  "POST /voice-interview/finalize"
);

console.log(
  "POST /university-comparison"
);

console.log(
  "GET /"
);

console.log(
  "GET /health"
);

console.log(
  "GET /firebase-status"
);

console.log(
  "GET /firebase-test"
);

console.log(
  "GET /public-stats"
);

console.log(
  "===================================="
);

// ============================================================
// 404 HANDLER
// ============================================================

app.use(
  (
    req,
    res
  ) => {

    console.warn(
      `⚠️ Route not found: ${req.method} ${req.originalUrl}`
    );

    res.status(
      404
    ).json({
      success:
        false,

      error:
        "API endpoint not found.",

      path:
        req.originalUrl,

      method:
        req.method,
    });
  }
);

// ============================================================
// GLOBAL ERROR HANDLER
// ============================================================

app.use(
  (
    error,
    req,
    res,
    next
  ) => {

    console.error(
      "===================================="
    );

    console.error(
      "GLOBAL SERVER ERROR"
    );

    console.error(
      "===================================="
    );

    console.error(
      error
    );

    console.error(
      "===================================="
    );

    // --------------------------------------------------------
    // CORS ERROR
    // --------------------------------------------------------

    if (
      error.message ===
      "Not allowed by EduBridgeAI CORS policy."
    ) {

      return res.status(
        403
      ).json({
        success:
          false,

        error:
          "Request blocked by EduBridgeAI CORS policy.",
      });
    }

    // --------------------------------------------------------
    // GENERAL ERROR
    // --------------------------------------------------------

    res.status(
      error.status || 500
    ).json({
      success:
        false,

      error:
        error.message ||
        "Internal server error.",
    });
  }
);

// ============================================================
// START SERVER
// ============================================================

app.listen(
  PORT,
  () => {

    console.log("");

    console.log(
      "===================================="
    );

    console.log(
      "🚀 EduBridgeAI Backend Started"
    );

    console.log(
      "===================================="
    );

    console.log(
      `Environment: ${NODE_ENV}`
    );

    console.log(
      `Port: ${PORT}`
    );

    console.log(
      `Firebase Admin: ${
        firebaseAdminReady
          ? "Connected"
          : "Not Connected"
      }`
    );

    console.log(
      `Frontend URL: ${
        frontendUrl ||
        "Development / unrestricted"
      }`
    );

    console.log(
      "Health: /health"
    );

    console.log(
      "Firebase: /firebase-status"
    );

    console.log(
      "Test: /firebase-test"
    );

    console.log(
      "Public Stats: /public-stats"
    );

    console.log(
      "Comparison: /university-comparison"
    );

    console.log(
      "Voice Interview: /voice-interview"
    );

    console.log(
      "Voice Finalize: /voice-interview/finalize"
    );

    console.log(
      "===================================="
    );

    console.log("");
  }
);