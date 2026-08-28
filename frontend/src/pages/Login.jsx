import { useState } from "react";

import {
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  getMultiFactorResolver,
  TotpMultiFactorGenerator,
} from "firebase/auth";

import toast from "react-hot-toast";

import { auth, provider } from "../firebase";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  // ============================================================
  // NORMAL LOGIN STATE
  // ============================================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // ============================================================
  // TOTP MFA STATE
  // ============================================================

  const [showMfaVerification, setShowMfaVerification] =
    useState(false);

  const [verificationCode, setVerificationCode] =
    useState("");

  const [mfaResolver, setMfaResolver] =
    useState(null);

  // ============================================================
  // START TOTP MFA VERIFICATION
  // ============================================================

  function startMfaVerification(resolver) {
    if (!resolver) {
      throw new Error(
        "Unable to initialize two-factor authentication."
      );
    }

    const hints = resolver.hints || [];

    if (hints.length === 0) {
      throw new Error(
        "No two-factor authentication method is available for this account."
      );
    }

    // EduBridgeAI intentionally uses TOTP instead of SMS
    // so users can use an authenticator app without SMS costs.
    const totpHint = hints.find(
      (hint) =>
        hint.factorId ===
        TotpMultiFactorGenerator.FACTOR_ID
    );

    if (!totpHint) {
      throw new Error(
        "Your account does not have an authenticator-app two-factor method enrolled."
      );
    }

    setMfaResolver(resolver);
    setVerificationCode("");
    setShowMfaVerification(true);

    toast.success(
      "Open your authenticator app and enter the 6-digit code."
    );
  }

  // ============================================================
  // NORMAL EMAIL/PASSWORD LOGIN
  // ============================================================

  async function handleLogin(e) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error(
        "Please enter both email and password."
      );

      return;
    }

    setLoading(true);

    try {
      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      await userCredential.user.reload();

      if (!userCredential.user.emailVerified) {
        await signOut(auth);

        toast.error(
          "Please verify your email before logging in. Check your Inbox or Spam folder."
        );

        return;
      }

      toast.success(
        "Login Successful!"
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Login error:",
        error
      );

      // ========================================================
      // TOTP MFA REQUIRED
      // ========================================================

      if (
        error.code ===
        "auth/multi-factor-auth-required"
      ) {
        try {
          const resolver =
            getMultiFactorResolver(
              auth,
              error
            );

          startMfaVerification(
            resolver
          );
        } catch (mfaError) {
          console.error(
            "MFA resolver error:",
            mfaError
          );

          toast.error(
            mfaError.message ||
              "Unable to start two-factor authentication."
          );
        }

        return;
      }

      // ========================================================
      // NORMAL AUTH ERRORS
      // ========================================================

      switch (error.code) {
        case "auth/invalid-credential":
          toast.error(
            "Incorrect email or password."
          );
          break;

        case "auth/user-not-found":
          toast.error(
            "No account exists with this email."
          );
          break;

        case "auth/wrong-password":
          toast.error(
            "Incorrect password."
          );
          break;

        case "auth/invalid-email":
          toast.error(
            "Please enter a valid email address."
          );
          break;

        case "auth/too-many-requests":
          toast.error(
            "Too many failed login attempts. Please try again later."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to log in."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // VERIFY TOTP MFA CODE
  // ============================================================

  async function handleVerifyMfa() {
    if (!mfaResolver) {
      toast.error(
        "Your verification session has expired. Please log in again."
      );

      return;
    }

    const cleanCode =
      verificationCode.trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      toast.error(
        "Please enter the 6-digit code from your authenticator app."
      );

      return;
    }

    setLoading(true);

    try {
      // --------------------------------------------------------
      // FIND THE TOTP FACTOR
      // --------------------------------------------------------

      const totpHint =
        (mfaResolver.hints || []).find(
          (hint) =>
            hint.factorId ===
            TotpMultiFactorGenerator.FACTOR_ID
        );

      if (!totpHint) {
        throw new Error(
          "No authenticator-app factor was found for this account."
        );
      }

      // --------------------------------------------------------
      // CREATE TOTP SIGN-IN ASSERTION
      // --------------------------------------------------------

      const multiFactorAssertion =
        TotpMultiFactorGenerator.assertionForSignIn(
          totpHint.uid,
          cleanCode
        );

      // --------------------------------------------------------
      // COMPLETE FIREBASE MFA SIGN-IN
      // --------------------------------------------------------

      const userCredential =
        await mfaResolver.resolveSignIn(
          multiFactorAssertion
        );

      await userCredential.user.reload();

      // --------------------------------------------------------
      // EMAIL VERIFICATION CHECK
      // --------------------------------------------------------

      if (
        !userCredential.user.emailVerified
      ) {
        await signOut(auth);

        toast.error(
          "Please verify your email before continuing."
        );

        cleanupMfa();
        return;
      }

      // --------------------------------------------------------
      // SUCCESS
      // --------------------------------------------------------

      toast.success(
        "Two-factor authentication verified!"
      );

      cleanupMfa();

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "❌ TOTP MFA verification error:",
        error
      );

      switch (error.code) {
        case "auth/invalid-verification-code":
          toast.error(
            "Incorrect authenticator code. Please check your authenticator app and try again."
          );
          break;

        case "auth/code-expired":
          toast.error(
            "This authenticator code has expired. Please enter the newest 6-digit code."
          );
          break;

        case "auth/invalid-multi-factor-session":
          toast.error(
            "Your two-factor session has expired. Please log in again."
          );
          cleanupMfa();
          break;

        case "auth/user-token-expired":
          toast.error(
            "Your login session has expired. Please log in again."
          );
          cleanupMfa();
          break;

        case "auth/too-many-requests":
          toast.error(
            "Too many verification attempts. Please try again later."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Two-factor verification failed."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // CANCEL MFA
  // ============================================================

  function handleCancelMfa() {
    cleanupMfa();

    setLoading(false);

    toast(
      "Two-factor authentication cancelled.",
      {
        icon: "🔐",
      }
    );
  }

  // ============================================================
  // CLEAN MFA STATE
  // ============================================================

  function cleanupMfa() {
    setShowMfaVerification(false);
    setVerificationCode("");
    setMfaResolver(null);
  }

  // ============================================================
  // GOOGLE LOGIN
  // ============================================================

  async function handleGoogleLogin() {
    setLoading(true);

    try {
      const userCredential =
        await signInWithPopup(
          auth,
          provider
        );

      await userCredential.user.reload();

      if (
        userCredential.user.emailVerified === false
      ) {
        await signOut(auth);

        toast.error(
          "Please verify your Google account email before continuing."
        );

        return;
      }

      toast.success(
        "Google Login Successful!"
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Google login error:",
        error
      );

      // --------------------------------------------------------
      // GOOGLE TOTP MFA
      // --------------------------------------------------------

      if (
        error.code ===
        "auth/multi-factor-auth-required"
      ) {
        try {
          const resolver =
            getMultiFactorResolver(
              auth,
              error
            );

          startMfaVerification(
            resolver
          );
        } catch (mfaError) {
          console.error(
            "Google MFA error:",
            mfaError
          );

          toast.error(
            mfaError.message ||
              "Unable to start two-factor authentication."
          );
        }

        return;
      }

      switch (error.code) {
        case "auth/popup-closed-by-user":
          toast.error(
            "Google sign-in was cancelled."
          );
          break;

        case "auth/popup-blocked":
          toast.error(
            "Your browser blocked the Google sign-in popup."
          );
          break;

        case "auth/cancelled-popup-request":
          toast.error(
            "Google sign-in was cancelled."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Google login failed."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  // ============================================================
  // FORGOT PASSWORD
  // ============================================================

  async function handleForgotPassword() {
    if (!email.trim()) {
      toast.error(
        "Please enter your email address first."
      );

      return;
    }

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

      toast.success(
        "Password reset email has been sent. Please check your Inbox or Spam folder."
      );
    } catch (error) {
      console.error(
        "Password reset error:",
        error
      );

      switch (error.code) {
        case "auth/user-not-found":
          toast.error(
            "No account exists with this email."
          );
          break;

        case "auth/invalid-email":
          toast.error(
            "Please enter a valid email address."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to send password reset email."
          );
      }
    }
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <div className="bg-white shadow-2xl rounded-3xl p-10 w-full max-w-md">

        {/* ======================================================
            NORMAL LOGIN
        ======================================================= */}

        {!showMfaVerification ? (
          <>
            <h1 className="text-4xl font-bold text-center text-blue-700">
              Welcome Back
            </h1>

            <p className="text-center text-gray-500 mt-3 mb-8">
              Login to continue using EduBridgeAI
            </p>

            <form
              onSubmit={handleLogin}
              className="space-y-5"
            >
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
                style={{
                  color: "#000000",
                  backgroundColor: "#ffffff",
                  border: "2px solid #000000",
                  padding: "16px",
                  width: "100%",
                  fontSize: "16px",
                  borderRadius: "12px",
                  opacity: 1,
                  WebkitTextFillColor:
                    "#000000",
                }}
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
                style={{
                  color: "#000000",
                  backgroundColor: "#ffffff",
                  border: "2px solid #000000",
                  padding: "16px",
                  width: "100%",
                  fontSize: "16px",
                  borderRadius: "12px",
                  opacity: 1,
                  WebkitTextFillColor:
                    "#000000",
                }}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={
                    handleForgotPassword
                  }
                  className="text-blue-600 hover:underline text-sm font-medium"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-4 rounded-xl font-bold transition"
              >
                {loading
                  ? "Logging In..."
                  : "Login"}
              </button>
            </form>

            <div className="my-6 flex items-center">
              <div className="flex-1 border-t"></div>

              <span className="px-4 text-gray-500">
                OR
              </span>

              <div className="flex-1 border-t"></div>
            </div>

            <button
              onClick={
                handleGoogleLogin
              }
              disabled={loading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white p-4 rounded-xl font-bold transition"
            >
              Continue with Google
            </button>

            <p className="text-center mt-8 text-gray-600">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-blue-600 font-bold hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </>
        ) : (

          /* ====================================================
             TOTP MFA VERIFICATION
          ===================================================== */

          <div className="text-center">

            <div
              className="
                mx-auto
                w-16
                h-16
                rounded-2xl
                bg-blue-100
                flex
                items-center
                justify-center
                text-3xl
                mb-5
              "
            >
              🔐
            </div>

            <h1 className="text-3xl font-bold text-blue-700">
              Verify Your Identity
            </h1>

            <p className="text-gray-500 mt-3 leading-6">
              Two-factor authentication is enabled
              for your account.
            </p>

            <p className="text-sm text-gray-500 mt-2">
              Open your authenticator app and
              enter the current 6-digit code.
            </p>

            <div className="mt-7">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                value={
                  verificationCode
                }
                onChange={(e) =>
                  setVerificationCode(
                    e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  )
                }
                className="
                  w-full
                  text-center
                  tracking-[0.5em]
                  text-2xl
                  font-bold
                  border-2
                  border-slate-300
                  rounded-xl
                  p-4
                  focus:outline-none
                  focus:border-blue-500
                  focus:ring-2
                  focus:ring-blue-200
                "
              />
            </div>

            <button
              type="button"
              onClick={
                handleVerifyMfa
              }
              disabled={
                loading ||
                verificationCode.length !== 6
              }
              className="
                mt-5
                w-full
                bg-blue-600
                hover:bg-blue-700
                disabled:bg-gray-400
                text-white
                p-4
                rounded-xl
                font-bold
                transition
              "
            >
              {loading
                ? "Verifying..."
                : "Verify & Continue"}
            </button>

            <button
              type="button"
              onClick={
                handleCancelMfa
              }
              disabled={loading}
              className="
                mt-4
                text-sm
                text-gray-500
                hover:text-gray-800
                hover:underline
              "
            >
              Cancel and return to login
            </button>

          </div>
        )}

      </div>
    </div>
  );
}