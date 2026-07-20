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
      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      // Refresh latest user data
      await userCredential.user.reload();

      // Email Verification Check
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
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">

      <div className="bg-white shadow-2xl rounded-3xl p-10 w-full max-w-md">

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
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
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

          <div className="flex-1 border-t"></div>

          <span className="px-4 text-gray-500">
            OR
          </span>

          <div className="flex-1 border-t"></div>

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

      </div>

    </div>
  );
}