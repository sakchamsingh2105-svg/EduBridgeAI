import { useState } from "react";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";

import toast from "react-hot-toast";

import { auth, provider } from "../firebase";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // ===============================
  // Email Login
  // ===============================
  async function handleLogin(e) {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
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

      toast.success("Login Successful!");

      navigate("/dashboard");
    } catch (error) {
      switch (error.code) {
        case "auth/invalid-credential":
          toast.error("Incorrect email or password.");
          break;

        case "auth/user-not-found":
          toast.error("No account exists with this email.");
          break;

        case "auth/wrong-password":
          toast.error("Incorrect password.");
          break;

        case "auth/invalid-email":
          toast.error("Please enter a valid email address.");
          break;

        case "auth/too-many-requests":
          toast.error(
            "Too many failed login attempts. Please try again later."
          );
          break;

        default:
          toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  // ===============================
  // Google Login
  // ===============================
  async function handleGoogleLogin() {
    setLoading(true);

    try {
      await signInWithPopup(auth, provider);

      toast.success("Google Login Successful!");

      navigate("/dashboard");
    } catch (error) {
      switch (error.code) {
        case "auth/popup-closed-by-user":
          toast.error("Google sign-in was cancelled.");
          break;

        default:
          toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  // ===============================
  // Forgot Password
  // ===============================
  async function handleForgotPassword() {
    if (!email.trim()) {
      toast.error("Please enter your email address first.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);

      toast.success(
        "Password reset email has been sent. Please check your Inbox or Spam folder."
      );
    } catch (error) {
      switch (error.code) {
        case "auth/user-not-found":
          toast.error("No account exists with this email.");
          break;

        case "auth/invalid-email":
          toast.error("Please enter a valid email address.");
          break;

        default:
          toast.error(error.message);
      }
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background: "#f1f5f9",
      }}
    >
      <div className="bg-white text-black shadow-2xl rounded-3xl p-10 w-full max-w-md">
        <h1 className="text-4xl font-bold text-center text-blue-700">
          Welcome Back
        </h1>

        <p className="text-center text-gray-600 mt-3 mb-8">
          Login to continue using EduBridgeAI
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <input
            type="email"
            autoComplete="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            required
            className="w-full rounded-xl p-4 border-2 border-slate-300 bg-white text-black placeholder:text-gray-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
            style={{
              color: "#000000",
              backgroundColor: "#ffffff",
              WebkitTextFillColor: "#000000",
              caretColor: "#2563eb",
            }}
          />

          <input
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
            className="w-full rounded-xl p-4 border-2 border-slate-300 bg-white text-black placeholder:text-gray-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
            style={{
              color: "#000000",
              backgroundColor: "#ffffff",
              WebkitTextFillColor: "#000000",
              caretColor: "#2563eb",
            }}
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleForgotPassword}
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
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        <div className="my-6 flex items-center">
          <div className="flex-1 border-t border-gray-300"></div>

          <span className="px-4 text-gray-500">OR</span>

          <div className="flex-1 border-t border-gray-300"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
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

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-blue-600 hover:underline font-medium"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}