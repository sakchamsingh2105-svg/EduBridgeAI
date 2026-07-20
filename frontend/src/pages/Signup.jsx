import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  sendEmailVerification,
  signOut,
} from "firebase/auth";

import toast from "react-hot-toast";

import { auth, provider } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // ==========================================
  // Email Sign Up
  // ==========================================
  async function handleSignup(e) {
    e.preventDefault();

    if (loading) return;

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      toast.error("Please enter your email.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      // Update display name
      await updateProfile(userCredential.user, {
        displayName: fullName.trim(),
      });

      // Send email verification
      await sendEmailVerification(userCredential.user);

      // Sign out until verified
      await signOut(auth);

      toast.success(
        "Account created successfully! A verification email has been sent. Please check your Inbox or Spam folder before logging in.",
        {
          duration: 6000,
        }
      );

      navigate("/login");

    } catch (error) {

      switch (error.code) {

        case "auth/email-already-in-use":
          toast.error("This email is already registered.");
          break;

        case "auth/invalid-email":
          toast.error("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          toast.error("Password should be at least 6 characters.");
          break;

        default:
          toast.error(error.message);

      }

    } finally {

      setLoading(false);

    }
  }

  // ==========================================
  // Google Sign Up
  // ==========================================
  async function handleGoogleSignup() {

    if (loading) return;

    try {

      setLoading(true);

      await signInWithPopup(auth, provider);

      toast.success("Google Sign Up Successful!");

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex justify-center items-center p-6">

      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md">

        <h1 className="text-4xl font-bold text-center text-blue-700">
          Create Account
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          Join EduBridgeAI and start your admission journey.
        </p>

        <form
          onSubmit={handleSignup}
          className="space-y-5"
        >

          <input
            type="text"
            autoComplete="name"
            placeholder="Full Name"
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={loading}
            required
          />

          <input
            type="email"
            autoComplete="email"
            placeholder="Email Address"
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            required
          />

          <input
            type="password"
            autoComplete="new-password"
            placeholder="Password"
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            required
          />

          <input
            type="password"
            autoComplete="new-password"
            placeholder="Confirm Password"
            className="w-full border rounded-xl p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-xl transition duration-200"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

        </form>

        <div className="flex items-center my-6">

          <div className="flex-1 border-t"></div>

          <span className="mx-3 text-gray-500">
            OR
          </span>

          <div className="flex-1 border-t"></div>

        </div>

        <button
          onClick={handleGoogleSignup}
          disabled={loading}
          className="w-full bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white py-4 rounded-xl font-semibold transition duration-200"
        >
          Continue with Google
        </button>

        <p className="text-center mt-8 text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>

      </div>

    </div>
  );
}