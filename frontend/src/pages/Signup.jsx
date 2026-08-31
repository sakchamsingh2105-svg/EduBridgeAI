import { useState } from "react";

import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  sendEmailVerification,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import toast from "react-hot-toast";

import { auth, provider, db } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // =========================================================
  // EMAIL / PASSWORD SIGNUP
  // =========================================================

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

      const user = userCredential.user;

      // -------------------------------------------------------
      // SAVE DISPLAY NAME
      // -------------------------------------------------------

      await updateProfile(user, {
        displayName: fullName.trim(),
      });

      // -------------------------------------------------------
      // CREATE USER DOCUMENT
      // -------------------------------------------------------
      //
      // This makes every successful signup count as 1 student.
      //
      // Firestore path:
      // users/{uid}
      //

      await setDoc(
        doc(db, "users", user.uid),
        {
          fullName: fullName.trim(),
          name: fullName.trim(),
          email: user.email || email.trim(),
          createdAt: serverTimestamp(),
        },
        {
          merge: true,
        }
      );

      // -------------------------------------------------------
      // EMAIL VERIFICATION
      // -------------------------------------------------------

      await sendEmailVerification(user);

      await signOut(auth);

      toast.success(
        "Account created successfully! A verification email has been sent.",
        {
          duration: 6000,
        }
      );

      navigate("/login");
    } catch (error) {
      console.error("Signup error:", error);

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
          toast.error(
            error.message || "Unable to create account."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // GOOGLE SIGNUP
  // =========================================================

  async function handleGoogleSignup() {
    if (loading) return;

    try {
      setLoading(true);

      const userCredential = await signInWithPopup(
        auth,
        provider
      );

      const user = userCredential.user;

      // -------------------------------------------------------
      // CHECK WHETHER USER DOCUMENT ALREADY EXISTS
      // -------------------------------------------------------

      const userRef = doc(
        db,
        "users",
        user.uid
      );

      const existingUser =
        await getDoc(userRef);

      // -------------------------------------------------------
      // CREATE USER DOCUMENT ONLY FOR A NEW USER
      // -------------------------------------------------------

      if (!existingUser.exists()) {
        await setDoc(userRef, {
          fullName:
            user.displayName || "Student",

          name:
            user.displayName || "Student",

          email:
            user.email || "",

          createdAt:
            serverTimestamp(),

          provider:
            "google",
        });
      }

      toast.success(
        existingUser.exists()
          ? "Welcome back!"
          : "Google Sign Up Successful!"
      );

      navigate("/dashboard");
    } catch (error) {
      console.error(
        "Google signup error:",
        error
      );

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
              "Unable to sign in with Google."
          );
      }
    } finally {
      setLoading(false);
    }
  }

  // =========================================================
  // INPUT STYLES
  // =========================================================

  const inputClass =
    "w-full rounded-xl p-4 bg-white text-black border border-gray-300 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:bg-slate-800 dark:text-white dark:border-slate-600 dark:placeholder-slate-400";

  // =========================================================
  // UI
  // =========================================================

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
            className={inputClass}
            value={fullName}
            onChange={(e) =>
              setFullName(e.target.value)
            }
            disabled={loading}
            required
          />

          <input
            type="email"
            autoComplete="email"
            placeholder="Email Address"
            className={inputClass}
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            disabled={loading}
            required
          />

          <input
            type="password"
            autoComplete="new-password"
            placeholder="Password"
            className={inputClass}
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            disabled={loading}
            required
          />

          <input
            type="password"
            autoComplete="new-password"
            placeholder="Confirm Password"
            className={inputClass}
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(
                e.target.value
              )
            }
            disabled={loading}
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-xl transition duration-200"
          >
            {loading
              ? "Creating Account..."
              : "Sign Up"}
          </button>

        </form>

        <div className="flex items-center my-6">

          <div className="flex-1 border-t" />

          <span className="mx-3 text-gray-500">
            OR
          </span>

          <div className="flex-1 border-t" />

        </div>

        <button
          type="button"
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