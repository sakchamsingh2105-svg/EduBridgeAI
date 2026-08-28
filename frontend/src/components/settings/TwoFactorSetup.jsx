import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import {
  multiFactor,
  PhoneAuthProvider,
  PhoneMultiFactorGenerator,
  RecaptchaVerifier,
} from "firebase/auth";

import { auth } from "../../firebase";

// ============================================================
// TWO FACTOR SETUP
// ============================================================

export default function TwoFactorSetup({
  onSuccess,
  onCancel,
}) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] =
    useState("");

  const [verificationId, setVerificationId] =
    useState(null);

  const [step, setStep] = useState("phone");

  const [loading, setLoading] = useState(false);

  const [recaptchaReady, setRecaptchaReady] =
    useState(false);

  const recaptchaVerifierRef =
    useRef(null);

  // ==========================================================
  // CLEAN RECAPTCHA
  // ==========================================================

  function cleanupRecaptcha() {
    if (recaptchaVerifierRef.current) {
      try {
        recaptchaVerifierRef.current.clear();
      } catch (error) {
        console.warn(
          "Could not clear reCAPTCHA:",
          error
        );
      }

      recaptchaVerifierRef.current = null;
    }

    setRecaptchaReady(false);
  }

  // ==========================================================
  // CLEANUP ON UNMOUNT
  // ==========================================================

  useEffect(() => {
    return () => {
      cleanupRecaptcha();
    };
  }, []);

  // ==========================================================
  // CREATE RECAPTCHA
  // ==========================================================

  function createRecaptcha() {
    if (recaptchaVerifierRef.current) {
      return recaptchaVerifierRef.current;
    }

    const container =
      document.getElementById(
        "two-factor-recaptcha"
      );

    if (!container) {
      throw new Error(
        "reCAPTCHA container was not found."
      );
    }

    const verifier =
      new RecaptchaVerifier(
        auth,
        container,
        {
          size: "normal",

          callback: () => {
            console.log(
              "✅ 2FA reCAPTCHA completed."
            );

            setRecaptchaReady(true);
          },

          "expired-callback": () => {
            console.log(
              "⚠️ 2FA reCAPTCHA expired."
            );

            setRecaptchaReady(false);
          },

          "error-callback": () => {
            console.error(
              "❌ 2FA reCAPTCHA error."
            );

            setRecaptchaReady(false);

            toast.error(
              "reCAPTCHA could not be completed. Please try again."
            );
          },
        }
      );

    recaptchaVerifierRef.current =
      verifier;

    verifier.render().catch((error) => {
      console.error(
        "❌ Failed to render reCAPTCHA:",
        error
      );

      cleanupRecaptcha();
    });

    return verifier;
  }

  // ==========================================================
  // SEND VERIFICATION CODE
  // ==========================================================

  async function handleSendCode() {
    const user = auth.currentUser;

    if (!user) {
      toast.error(
        "Please log in again before enabling two-factor authentication."
      );

      return;
    }

    const cleanPhone =
      phoneNumber.trim();

    // --------------------------------------------------------
    // PHONE VALIDATION
    // --------------------------------------------------------

    if (!cleanPhone) {
      toast.error(
        "Please enter your phone number."
      );

      return;
    }

    if (
      !cleanPhone.startsWith("+")
    ) {
      toast.error(
        "Enter your phone number in international format, for example +919876543210."
      );

      return;
    }

    if (
      !/^\+[1-9]\d{7,14}$/.test(
        cleanPhone
      )
    ) {
      toast.error(
        "Please enter a valid international phone number."
      );

      return;
    }

    setLoading(true);

    try {
      // ------------------------------------------------------
      // MAKE SURE RECAPTCHA EXISTS
      // ------------------------------------------------------

      const appVerifier =
        createRecaptcha();

      // ------------------------------------------------------
      // GET MFA SESSION
      // ------------------------------------------------------

      const multiFactorSession =
        await multiFactor(
          user
        ).getSession();

      console.log(
        "🔐 MFA session created."
      );

      // ------------------------------------------------------
      // PHONE AUTH PROVIDER
      // ------------------------------------------------------

      const phoneAuthProvider =
        new PhoneAuthProvider(
          auth
        );

      // ------------------------------------------------------
      // SEND SMS
      // ------------------------------------------------------

      const newVerificationId =
        await phoneAuthProvider.verifyPhoneNumber(
          {
            phoneNumber:
              cleanPhone,

            session:
              multiFactorSession,
          },
          appVerifier
        );

      // ------------------------------------------------------
      // SAVE VERIFICATION ID
      // ------------------------------------------------------

      setVerificationId(
        newVerificationId
      );

      setStep("code");

      toast.success(
        "Verification code sent to your phone."
      );

      console.log(
        "📱 MFA verification SMS sent."
      );

    } catch (error) {
      console.error(
        "❌ Failed to send MFA verification code:",
        error
      );

      cleanupRecaptcha();

      switch (error.code) {
        case "auth/invalid-phone-number":
          toast.error(
            "The phone number is invalid."
          );
          break;

        case "auth/quota-exceeded":
          toast.error(
            "SMS quota exceeded. Please try again later."
          );
          break;

        case "auth/too-many-requests":
          toast.error(
            "Too many attempts. Please try again later."
          );
          break;

        case "auth/requires-recent-login":
          toast.error(
            "For security, please log out and log in again before enabling 2FA."
          );
          break;

        case "auth/operation-not-allowed":
          toast.error(
            "SMS multi-factor authentication is not enabled in Firebase."
          );
          break;

        case "auth/captcha-check-failed":
          toast.error(
            "reCAPTCHA verification failed. Please reload the page and try again."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to send verification code."
          );
      }

    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // VERIFY CODE AND ENROLL MFA
  // ==========================================================

  async function handleVerifyCode() {
    const user = auth.currentUser;

    if (!user) {
      toast.error(
        "Your login session has expired. Please log in again."
      );

      return;
    }

    if (!verificationId) {
      toast.error(
        "Verification session is missing. Please request a new code."
      );

      return;
    }

    const cleanCode =
      verificationCode.trim();

    if (
      !/^\d{6}$/.test(cleanCode)
    ) {
      toast.error(
        "Please enter the 6-digit verification code."
      );

      return;
    }

    setLoading(true);

    try {
      // ------------------------------------------------------
      // CREATE PHONE CREDENTIAL
      // ------------------------------------------------------

      const phoneCredential =
        PhoneAuthProvider.credential(
          verificationId,
          cleanCode
        );

      // ------------------------------------------------------
      // CREATE MFA ASSERTION
      // ------------------------------------------------------

      const multiFactorAssertion =
        PhoneMultiFactorGenerator.assertion(
          phoneCredential
        );

      // ------------------------------------------------------
      // ENROLL PHONE AS MFA FACTOR
      // ------------------------------------------------------

      await multiFactor(
        user
      ).enroll(
        multiFactorAssertion,
        "EduBridgeAI Phone"
      );

      console.log(
        "✅ Phone successfully enrolled as MFA factor."
      );

      toast.success(
        "Two-factor authentication enabled successfully!",
        {
          duration: 3000,
        }
      );

      // ------------------------------------------------------
      // CLEANUP
      // ------------------------------------------------------

      cleanupRecaptcha();

      setVerificationId(null);
      setVerificationCode("");
      setStep("phone");

      // ------------------------------------------------------
      // INFORM SETTINGS PAGE
      // ------------------------------------------------------

      if (
        typeof onSuccess ===
        "function"
      ) {
        onSuccess();
      }

    } catch (error) {
      console.error(
        "❌ Failed to enroll MFA:",
        error
      );

      switch (error.code) {
        case "auth/invalid-verification-code":
          toast.error(
            "Incorrect verification code."
          );
          break;

        case "auth/code-expired":
          toast.error(
            "This verification code has expired. Please request a new code."
          );

          setStep("phone");
          setVerificationId(null);
          cleanupRecaptcha();
          break;

        case "auth/requires-recent-login":
          toast.error(
            "For security, please log out and log in again before enabling 2FA."
          );
          break;

        case "auth/second-factor-already-in-use":
          toast.error(
            "This phone number is already registered as a second factor."
          );
          break;

        case "auth/maximum-second-factor-count-exceeded":
          toast.error(
            "You have reached the maximum number of two-factor authentication methods."
          );
          break;

        case "auth/invalid-verification-id":
          toast.error(
            "The verification session expired. Please request a new code."
          );

          setStep("phone");
          setVerificationId(null);
          cleanupRecaptcha();
          break;

        default:
          toast.error(
            error.message ||
              "Unable to enable two-factor authentication."
          );
      }

    } finally {
      setLoading(false);
    }
  }

  // ==========================================================
  // CANCEL
  // ==========================================================

  function handleCancel() {
    cleanupRecaptcha();

    setVerificationId(null);
    setVerificationCode("");
    setStep("phone");

    if (
      typeof onCancel ===
      "function"
    ) {
      onCancel();
    }
  }

  // ==========================================================
  // BACK TO PHONE
  // ==========================================================

  function handleBackToPhone() {
    cleanupRecaptcha();

    setVerificationId(null);
    setVerificationCode("");
    setStep("phone");
  }

  // ==========================================================
  // UI
  // ==========================================================

  return (
    <div
      className="
        fixed
        inset-0
        z-[9999]
        flex
        items-center
        justify-center
        bg-black/60
        backdrop-blur-sm
        p-5
      "
    >

      <div
        className="
          w-full
          max-w-lg
          max-h-[90vh]
          overflow-y-auto
          rounded-3xl
          bg-white
          dark:bg-slate-900
          border
          border-slate-200
          dark:border-slate-800
          shadow-2xl
          p-6
          sm:p-8
        "
      >

        {/* ====================================================
            HEADER
        ===================================================== */}

        <div
          className="
            flex
            items-start
            justify-between
            gap-4
          "
        >

          <div>

            <div
              className="
                w-14
                h-14
                rounded-2xl
                bg-blue-100
                dark:bg-blue-900/30
                flex
                items-center
                justify-center
                text-3xl
                mb-4
              "
            >
              🔐
            </div>

            <h2
              className="
                text-2xl
                sm:text-3xl
                font-extrabold
                text-slate-900
                dark:text-white
              "
            >
              Enable Two-Factor Authentication
            </h2>

            <p
              className="
                mt-2
                text-sm
                leading-6
                text-slate-500
                dark:text-slate-400
              "
            >
              Add your phone number to protect your
              EduBridgeAI account with an additional
              verification step.
            </p>

          </div>

          <button
            type="button"
            onClick={handleCancel}
            disabled={loading}
            className="
              shrink-0
              w-10
              h-10
              rounded-xl
              text-slate-500
              hover:bg-slate-100
              dark:hover:bg-slate-800
              transition
            "
            aria-label="Close"
          >
            ✕
          </button>

        </div>


        {/* ====================================================
            STEP INDICATOR
        ===================================================== */}

        <div
          className="
            mt-7
            flex
            items-center
            gap-3
          "
        >

          <div
            className={`
              h-2
              flex-1
              rounded-full
              ${
                step === "phone" ||
                step === "code"
                  ? "bg-blue-600"
                  : "bg-slate-200"
              }
            `}
          />

          <div
            className={`
              h-2
              flex-1
              rounded-full
              ${
                step === "code"
                  ? "bg-blue-600"
                  : "bg-slate-200 dark:bg-slate-700"
              }
            `}
          />

        </div>


        {/* ====================================================
            PHONE STEP
        ===================================================== */}

        {step === "phone" && (

          <div className="mt-7">

            <label
              className="
                block
                text-sm
                font-semibold
                text-slate-700
                dark:text-slate-300
                mb-2
              "
            >
              Phone Number
            </label>

            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+919876543210"
              value={phoneNumber}
              onChange={(e) =>
                setPhoneNumber(
                  e.target.value
                )
              }
              disabled={loading}
              className="
                w-full
                rounded-xl
                border-2
                border-slate-300
                dark:border-slate-700
                bg-white
                dark:bg-slate-950
                text-slate-900
                dark:text-white
                p-4
                text-lg
                outline-none
                focus:border-blue-500
                focus:ring-4
                focus:ring-blue-100
                dark:focus:ring-blue-900/30
                disabled:opacity-60
              "
            />

            <p
              className="
                mt-2
                text-xs
                leading-5
                text-slate-500
                dark:text-slate-400
              "
            >
              Use international format, including
              your country code. For example:
              <strong> +919876543210</strong>
            </p>


            {/* ================================================
                RECAPTCHA
            ================================================= */}

            <div
              className="
                mt-6
                flex
                justify-center
                min-h-[78px]
              "
            >

              <div
                id="two-factor-recaptcha"
              />

            </div>


            <div
              className="
                mt-6
                rounded-2xl
                bg-blue-50
                dark:bg-blue-950/20
                border
                border-blue-200
                dark:border-blue-900
                p-4
              "
            >

              <p
                className="
                  text-sm
                  leading-6
                  text-blue-700
                  dark:text-blue-300
                "
              >
                🛡️ After verification, Firebase will
                require a code from this phone whenever
                your account signs in from a new login
                session requiring MFA.
              </p>

            </div>


            <button
              type="button"
              onClick={handleSendCode}
              disabled={
                loading ||
                !phoneNumber.trim()
              }
              className="
                mt-6
                w-full
                rounded-xl
                bg-blue-600
                hover:bg-blue-700
                disabled:bg-slate-400
                text-white
                p-4
                font-bold
                transition
              "
            >
              {loading
                ? "Sending Code..."
                : "Send Verification Code"}
            </button>


            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="
                mt-4
                w-full
                text-sm
                font-medium
                text-slate-500
                hover:text-slate-800
                dark:hover:text-white
                transition
              "
            >
              Cancel
            </button>

          </div>

        )}


        {/* ====================================================
            CODE STEP
        ===================================================== */}

        {step === "code" && (

          <div className="mt-7">

            <div
              className="
                rounded-2xl
                bg-emerald-50
                dark:bg-emerald-950/20
                border
                border-emerald-200
                dark:border-emerald-900
                p-4
              "
            >

              <p
                className="
                  text-sm
                  leading-6
                  text-emerald-700
                  dark:text-emerald-300
                "
              >
                📱 A verification code has been sent
                to <strong>{phoneNumber}</strong>.
              </p>

            </div>


            <label
              className="
                block
                text-sm
                font-semibold
                text-slate-700
                dark:text-slate-300
                mt-6
                mb-2
              "
            >
              Verification Code
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={verificationCode}
              onChange={(e) =>
                setVerificationCode(
                  e.target.value.replace(
                    /\D/g,
                    ""
                  )
                )
              }
              disabled={loading}
              className="
                w-full
                rounded-xl
                border-2
                border-slate-300
                dark:border-slate-700
                bg-white
                dark:bg-slate-950
                text-slate-900
                dark:text-white
                text-center
                tracking-[0.5em]
                text-2xl
                font-bold
                p-4
                outline-none
                focus:border-blue-500
                focus:ring-4
                focus:ring-blue-100
                dark:focus:ring-blue-900/30
              "
            />


            <button
              type="button"
              onClick={handleVerifyCode}
              disabled={
                loading ||
                verificationCode.length !== 6
              }
              className="
                mt-6
                w-full
                rounded-xl
                bg-blue-600
                hover:bg-blue-700
                disabled:bg-slate-400
                text-white
                p-4
                font-bold
                transition
              "
            >
              {loading
                ? "Enabling 2FA..."
                : "Verify & Enable 2FA"}
            </button>


            <button
              type="button"
              onClick={handleBackToPhone}
              disabled={loading}
              className="
                mt-4
                w-full
                text-sm
                font-medium
                text-slate-500
                hover:text-slate-800
                dark:hover:text-white
                transition
              "
            >
              ← Use a different phone number
            </button>

          </div>

        )}

      </div>

    </div>
  );
}