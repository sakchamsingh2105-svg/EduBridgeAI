const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const fs = require("fs");
const path = require("path");

async function enableTOTP() {
  try {
    console.log("====================================");
    console.log("🔐 Enabling Firebase TOTP MFA");
    console.log("====================================");

    const serviceAccountPath = path.join(
      __dirname,
      "firebase-service-account.json"
    );

    if (!fs.existsSync(serviceAccountPath)) {
      throw new Error(
        `Firebase service account file not found:\n${serviceAccountPath}`
      );
    }

    const serviceAccount = require(serviceAccountPath);

    if (
      !serviceAccount.project_id ||
      !serviceAccount.client_email ||
      !serviceAccount.private_key
    ) {
      throw new Error(
        "Service account JSON is missing required fields."
      );
    }

    console.log(
      `Firebase project: ${serviceAccount.project_id}`
    );

    initializeApp({
      credential: cert(serviceAccount),
    });

    const auth = getAuth();

    await auth.projectConfigManager().updateProjectConfig({
      multiFactorConfig: {
        providerConfigs: [
          {
            state: "ENABLED",

            totpProviderConfig: {
              // Accept the current TOTP window
              // plus 5 adjacent windows.
              adjacentIntervals: 5,
            },
          },
        ],
      },
    });

    console.log("");
    console.log("====================================");
    console.log("✅ TOTP MFA ENABLED SUCCESSFULLY");
    console.log("====================================");
    console.log("");
    console.log(
      "Your EduBridgeAI project can now use:"
    );
    console.log("• QR-code authentication");
    console.log("• Google Authenticator");
    console.log("• Microsoft Authenticator");
    console.log("• Other TOTP authenticator apps");
    console.log("");
    console.log(
      "No SMS verification is required."
    );
    console.log("====================================");

    process.exit(0);
  } catch (error) {
    console.error("");
    console.error("====================================");
    console.error("❌ FAILED TO ENABLE TOTP MFA");
    console.error("====================================");
    console.error(error);
    console.error("====================================");

    process.exit(1);
  }
}

enableTOTP();