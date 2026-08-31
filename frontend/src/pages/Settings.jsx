import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import AppearanceSettings from "../components/settings/AppearanceSettings";
import NotificationSettings from "../components/settings/NotificationSettings";
import AISettings from "../components/settings/AISettings";
import AccountCard from "../components/settings/AccountCard";
import PrivacyCard from "../components/settings/PrivacyCard";
import StorageCard from "../components/settings/StorageCard";
import DangerZone from "../components/settings/DangerZone";

import Sidebar from "../components/sidebar/Sidebar";

import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  getNotificationSettings,
  saveNotificationSettings,
} from "../services/notificationSettingsService";

import {
  multiFactor,
  TotpMultiFactorGenerator,
} from "firebase/auth";

import QRCode from "qrcode";

// ============================================================
// DEFAULT PRIVACY SETTINGS
// ============================================================

const DEFAULT_PRIVACY_SETTINGS = {
  profileVisible: false,
  analytics: true,
  twoFactor: false,
};

// ============================================================
// SETTINGS PAGE
// ============================================================

export default function Settings() {

  // ==========================================================
  // NOTIFICATION STATE
  // ==========================================================

  const [
    notificationSettings,
    setNotificationSettings,
  ] = useState(DEFAULT_NOTIFICATION_SETTINGS);

  const [
    notificationsLoading,
    setNotificationsLoading,
  ] = useState(true);

  const [
    notificationsSaving,
    setNotificationsSaving,
  ] = useState(false);

  // ==========================================================
  // PRIVACY STATE
  // ==========================================================

  const [
    privacySettings,
    setPrivacySettings,
  ] = useState(DEFAULT_PRIVACY_SETTINGS);

  const [
    privacyLoading,
    setPrivacyLoading,
  ] = useState(true);

  const [
    privacySaving,
    setPrivacySaving,
  ] = useState(false);

  // ==========================================================
  // TOTP MFA STATE
  // ==========================================================

  const [
    showMfaSetup,
    setShowMfaSetup,
  ] = useState(false);

  const [
    mfaStep,
    setMfaStep,
  ] = useState("setup");

  const [
    mfaVerificationCode,
    setMfaVerificationCode,
  ] = useState("");

  const [
    mfaTotpSecret,
    setMfaTotpSecret,
  ] = useState(null);

  const [
    mfaQrCodeDataUrl,
    setMfaQrCodeDataUrl,
  ] = useState("");

  const [
    mfaSecretKey,
    setMfaSecretKey,
  ] = useState("");

  const [
    mfaLoading,
    setMfaLoading,
  ] = useState(false);

  // ==========================================================
  // SIDEBAR VISIBILITY
  // ==========================================================

  const [showSidebar, setShowSidebar] = useState(true);

  // ==========================================================
  // LOAD ALL SETTINGS
  // ==========================================================

  useEffect(() => {

    let mounted = true;

    async function loadSettings() {

      // ------------------------------------------------------
      // LOAD NOTIFICATIONS
      // ------------------------------------------------------

      try {

        setNotificationsLoading(true);

        const settings =
          await getNotificationSettings();

        if (mounted) {

          setNotificationSettings(
            settings
          );

        }

      } catch (error) {

        console.error(
          "Failed to load notification settings:",
          error
        );

        if (mounted) {

          toast.error(
            "Failed to load notification settings."
          );

        }

      } finally {

        if (mounted) {

          setNotificationsLoading(false);

        }

      }

      // ------------------------------------------------------
      // LOAD PRIVACY
      // ------------------------------------------------------

      try {

        setPrivacyLoading(true);

        const user =
          auth.currentUser;

        if (!user) {

          console.warn(
            "No authenticated user found while loading privacy settings."
          );

          if (mounted) {

            setPrivacySettings(
              DEFAULT_PRIVACY_SETTINGS
            );

          }

          return;

        }

        const userRef =
          doc(
            db,
            "users",
            user.uid
          );

        const snapshot =
          await getDoc(userRef);

        let firestorePrivacy =
          {};

        if (snapshot.exists()) {

          const data =
            snapshot.data();

          firestorePrivacy =
            data?.settings?.privacy || {};

        }

        // ----------------------------------------------------
        // CHECK ACTUAL FIREBASE TOTP MFA ENROLLMENT
        // ----------------------------------------------------

        let actualTwoFactor =
          false;

        try {

          const enrolledFactors =
            multiFactor(user)
              .enrolledFactors;

          actualTwoFactor =
            enrolledFactors.some(
              (factor) =>
                factor.factorId ===
                TotpMultiFactorGenerator.FACTOR_ID
            );

          console.log(
            "🔐 Firebase MFA factors:",
            enrolledFactors
          );

        } catch (mfaError) {

          console.warn(
            "Could not read Firebase MFA enrollment:",
            mfaError
          );

        }

        // ----------------------------------------------------
        // IMPORTANT:
        //
        // twoFactor comes from REAL Firebase MFA enrollment.
        // Firestore is only used for the other privacy settings.
        // ----------------------------------------------------

        const loadedPrivacy = {

          ...DEFAULT_PRIVACY_SETTINGS,

          ...firestorePrivacy,

          twoFactor:
            actualTwoFactor,

        };

        if (mounted) {

          setPrivacySettings(
            loadedPrivacy
          );

        }

        console.log(
          "🔐 Privacy settings loaded:",
          loadedPrivacy
        );

      } catch (error) {

        console.error(
          "Failed to load privacy settings:",
          error
        );

        if (mounted) {

          setPrivacySettings(
            DEFAULT_PRIVACY_SETTINGS
          );

          toast.error(
            "Failed to load privacy settings."
          );

        }

      } finally {

        if (mounted) {

          setPrivacyLoading(false);

        }

      }

    }

    loadSettings();

    return () => {

      mounted = false;

    };

  }, []);

  // ==========================================================
  // TOGGLE NOTIFICATION
  // ==========================================================

  async function handleNotificationToggle(
    key
  ) {

    if (notificationsSaving) {
      return;
    }

    const previousSettings =
      notificationSettings;

    const newValue =
      !Boolean(
        previousSettings[key]
      );

    const updatedSettings = {
      ...previousSettings,
      [key]: newValue,
    };

    setNotificationSettings(
      updatedSettings
    );

    try {

      setNotificationsSaving(true);

      await saveNotificationSettings(
        updatedSettings
      );

      console.log(
        "🔔 Notification setting saved:",
        key,
        newValue
      );

    } catch (error) {

      console.error(
        "Failed to save notification setting:",
        error
      );

      setNotificationSettings(
        previousSettings
      );

      toast.error(
        "Unable to save notification preference."
      );

    } finally {

      setNotificationsSaving(false);

    }

  }

  // ==========================================================
  // RESET TOTP MFA SETUP
  // ==========================================================

  function resetMfaSetup() {

    setShowMfaSetup(false);
    setMfaStep("setup");
    setMfaVerificationCode("");
    setMfaTotpSecret(null);
    setMfaQrCodeDataUrl("");
    setMfaSecretKey("");
    setMfaLoading(false);

  }

  // ==========================================================
  // OPEN TOTP MFA SETUP
  // ==========================================================

  async function startMfaSetup() {

    const user =
      auth.currentUser;

    if (!user) {

      toast.error(
        "Please log in again before enabling two-factor authentication."
      );

      return;

    }

    // --------------------------------------------------------
    // ALREADY ENROLLED?
    // --------------------------------------------------------

    try {

      const enrolledFactors =
        multiFactor(user)
          .enrolledFactors;

      const totpFactor =
        enrolledFactors.find(
          (factor) =>
            factor.factorId ===
            TotpMultiFactorGenerator.FACTOR_ID
        );

      if (totpFactor) {

        toast(
          "Authenticator-app two-factor authentication is already enabled.",
          {
            icon: "🔐",
          }
        );

        setPrivacySettings(
          (previous) => ({
            ...previous,
            twoFactor: true,
          })
        );

        return;

      }

    } catch (error) {

      console.warn(
        "Could not inspect current MFA factors:",
        error
      );

    }

    setMfaVerificationCode("");
    setMfaTotpSecret(null);
    setMfaQrCodeDataUrl("");
    setMfaSecretKey("");
    setMfaStep("setup");
    setShowMfaSetup(true);
    setMfaLoading(true);

    try {

      // ------------------------------------------------------
      // GET MFA SESSION
      // ------------------------------------------------------

      const multiFactorSession =
        await multiFactor(user)
          .getSession();

      console.log(
        "✅ TOTP MFA session created."
      );

      // ------------------------------------------------------
      // GENERATE TOTP SECRET
      // ------------------------------------------------------

      const totpSecret =
        await TotpMultiFactorGenerator.generateSecret(
          multiFactorSession
        );

      // ------------------------------------------------------
      // CREATE AUTHENTICATOR APP QR CODE
      // ------------------------------------------------------

      const qrCodeUri =
        totpSecret.generateQrCodeUrl(
          user.email || user.uid,
          "EduBridgeAI"
        );

      const qrCodeDataUrl =
        await QRCode.toDataURL(
          qrCodeUri,
          {
            width: 240,
            margin: 2,
          }
        );

      setMfaTotpSecret(
        totpSecret
      );

      setMfaQrCodeDataUrl(
        qrCodeDataUrl
      );

      setMfaSecretKey(
        totpSecret.secretKey || ""
      );

      setMfaStep("verify");

      console.log(
        "✅ TOTP secret generated and QR code prepared."
      );

    } catch (error) {

      console.error(
        "❌ Failed to prepare TOTP MFA:",
        error
      );

      setShowMfaSetup(false);

      switch (error.code) {

        case "auth/requires-recent-login":
          toast.error(
            "For security, please log out and log in again, then enable Two-Factor Authentication."
          );
          break;

        case "auth/multi-factor-auth-required":
          toast.error(
            "A second authentication step is required before MFA can be changed."
          );
          break;

        case "auth/operation-not-allowed":
          toast.error(
            "TOTP authentication is not enabled in Firebase yet. Enable TOTP MFA in Authentication → Sign-in method → Advanced."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to prepare authenticator-app two-factor authentication."
          );

      }

    } finally {

      setMfaLoading(false);

    }

  }

  // ==========================================================
  // COMPLETE TOTP MFA ENROLLMENT
  // ==========================================================

  async function completeMfaEnrollment() {

    const user =
      auth.currentUser;

    if (!user) {

      toast.error(
        "Your login session has expired. Please log in again."
      );

      return;

    }

    if (!mfaTotpSecret) {

      toast.error(
        "The authenticator setup session is missing. Please start again."
      );

      return;

    }

    const cleanCode =
      mfaVerificationCode
        .trim();

    if (!/^\d{6}$/.test(cleanCode)) {

      toast.error(
        "Please enter the 6-digit code shown in your authenticator app."
      );

      return;

    }

    setMfaLoading(true);

    try {

      // ------------------------------------------------------
      // CREATE TOTP ASSERTION
      // ------------------------------------------------------

      const multiFactorAssertion =
        TotpMultiFactorGenerator.assertionForEnrollment(
          mfaTotpSecret,
          cleanCode
        );

      // ------------------------------------------------------
      // ENROLL TOTP INTO FIREBASE MFA
      // ------------------------------------------------------

      await multiFactor(user)
        .enroll(
          multiFactorAssertion,
          "EduBridgeAI Authenticator"
        );

      console.log(
        "✅ Authenticator-app TOTP successfully enrolled into Firebase MFA."
      );

      // ------------------------------------------------------
      // UPDATE FIRESTORE
      // ------------------------------------------------------

      const userRef =
        doc(
          db,
          "users",
          user.uid
        );

      await setDoc(
        userRef,
        {
          settings: {
            privacy: {
              ...privacySettings,
              twoFactor: true,
            },
          },
        },
        {
          merge: true,
        }
      );

      // ------------------------------------------------------
      // UPDATE UI
      // ------------------------------------------------------

      setPrivacySettings(
        (previous) => ({
          ...previous,
          twoFactor: true,
        })
      );

      resetMfaSetup();

      toast.success(
        "Two-Factor Authentication enabled successfully!",
        {
          duration: 3000,
        }
      );

      console.log(
        "🔐 TOTP Two-Factor Authentication enabled."
      );

    } catch (error) {

      console.error(
        "❌ Failed to enroll TOTP MFA:",
        error
      );

      switch (error.code) {

        case "auth/invalid-verification-code":
          toast.error(
            "The authenticator code is incorrect or expired. Check the current 6-digit code and try again."
          );
          break;

        case "auth/second-factor-already-in-use":
        case "auth/multi-factor-info-already-in-use":
          toast.error(
            "This authenticator factor is already enrolled."
          );
          break;

        case "auth/requires-recent-login":
          toast.error(
            "For security, please log out and log in again before enabling two-factor authentication."
          );
          break;

        case "auth/operation-not-allowed":
          toast.error(
            "TOTP MFA is not enabled in Firebase. Enable it in Authentication → Sign-in method → Advanced."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to enable authenticator-app two-factor authentication."
          );

      }

    } finally {

      setMfaLoading(false);

    }

  }

  // ==========================================================
  // DISABLE TOTP MFA
  // ==========================================================

  async function disableMfa() {

    const user =
      auth.currentUser;

    if (!user) {

      toast.error(
        "Please log in again to change two-factor authentication."
      );

      return;

    }

    const enrolledFactors =
      multiFactor(user)
        .enrolledFactors;

    const totpFactor =
      enrolledFactors.find(
        (factor) =>
          factor.factorId ===
          TotpMultiFactorGenerator.FACTOR_ID
      );

    if (!totpFactor) {

      try {

        const userRef =
          doc(
            db,
            "users",
            user.uid
          );

        await setDoc(
          userRef,
          {
            settings: {
              privacy: {
                ...privacySettings,
                twoFactor: false,
              },
            },
          },
          {
            merge: true,
          }
        );

      } catch (error) {

        console.warn(
          "Could not synchronize disabled MFA state:",
          error
        );

      }

      setPrivacySettings(
        (previous) => ({
          ...previous,
          twoFactor: false,
        })
      );

      toast(
        "Authenticator-app two-factor authentication is already disabled.",
        {
          icon: "🔐",
        }
      );

      return;

    }

    const confirmed =
      window.confirm(
        "Are you sure you want to disable Two-Factor Authentication for your account?"
      );

    if (!confirmed) {
      return;
    }

    setPrivacySaving(true);

    try {

      await multiFactor(user)
        .unenroll(
          totpFactor.uid
        );

      console.log(
        "🔓 Firebase TOTP MFA factor removed."
      );

      const userRef =
        doc(
          db,
          "users",
          user.uid
        );

      await setDoc(
        userRef,
        {
          settings: {
            privacy: {
              ...privacySettings,
              twoFactor: false,
            },
          },
        },
        {
          merge: true,
        }
      );

      setPrivacySettings(
        (previous) => ({
          ...previous,
          twoFactor: false,
        })
      );

      toast.success(
        "Two-Factor Authentication disabled.",
        {
          duration: 2200,
        }
      );

    } catch (error) {

      console.error(
        "❌ Failed to disable TOTP MFA:",
        error
      );

      switch (error.code) {

        case "auth/requires-recent-login":
          toast.error(
            "For security, please log out and log in again before disabling two-factor authentication."
          );
          break;

        default:
          toast.error(
            error.message ||
              "Unable to disable two-factor authentication."
          );

      }

    } finally {

      setPrivacySaving(false);

    }

  }

  // ==========================================================
  // TOGGLE PRIVACY SETTING
  // ==========================================================

  async function handlePrivacyToggle(
    key
  ) {

    // --------------------------------------------------------
    // TWO-FACTOR AUTHENTICATION
    //
    // IMPORTANT:
    // This is handled separately because enabling MFA requires
    // an actual Firebase phone enrollment process.
    // --------------------------------------------------------

    if (
      key === "twoFactor"
    ) {

      if (privacySaving || mfaLoading) {
        return;
      }

      const currentlyEnabled =
        Boolean(
          privacySettings.twoFactor
        );

      if (currentlyEnabled) {

        await disableMfa();

      } else {

        await startMfaSetup();

      }

      return;

    }

    // --------------------------------------------------------
    // PREVENT DUPLICATE SAVES
    // --------------------------------------------------------

    if (privacySaving) {
      return;
    }

    // --------------------------------------------------------
    // CHECK USER
    // --------------------------------------------------------

    const user =
      auth.currentUser;

    if (!user) {

      toast.error(
        "Please log in again to change privacy settings."
      );

      return;

    }

    // --------------------------------------------------------
    // VALIDATE KEY
    // --------------------------------------------------------

    if (
      !Object.prototype.hasOwnProperty.call(
        DEFAULT_PRIVACY_SETTINGS,
        key
      )
    ) {

      console.warn(
        `Unknown privacy setting: ${key}`
      );

      return;

    }

    // --------------------------------------------------------
    // PREVIOUS SETTINGS
    // --------------------------------------------------------

    const previousSettings =
      privacySettings;

    // --------------------------------------------------------
    // NEW VALUE
    // --------------------------------------------------------

    const newValue =
      !Boolean(
        previousSettings[key]
      );

    // --------------------------------------------------------
    // UPDATED SETTINGS
    // --------------------------------------------------------

    const updatedSettings = {
      ...previousSettings,
      [key]: newValue,
    };

    // --------------------------------------------------------
    // UPDATE UI IMMEDIATELY
    // --------------------------------------------------------

    setPrivacySettings(
      updatedSettings
    );

    console.log(
      "🔐 Updating privacy setting:",
      key,
      newValue
    );

    // --------------------------------------------------------
    // SAVE TO FIRESTORE
    // --------------------------------------------------------

    try {

      setPrivacySaving(true);

      const userRef =
        doc(
          db,
          "users",
          user.uid
        );

      await setDoc(
        userRef,
        {
          settings: {
            privacy: updatedSettings,
          },
        },
        {
          merge: true,
        }
      );

      console.log(
        "✅ Privacy setting saved:",
        updatedSettings
      );

      toast.success(
        `${getPrivacySettingName(key)} ${
          newValue
            ? "enabled"
            : "disabled"
        }.`,
        {
          duration: 1800,
        }
      );

    } catch (error) {

      console.error(
        "❌ Failed to save privacy setting:",
        error
      );

      setPrivacySettings(
        previousSettings
      );

      toast.error(
        "Unable to save privacy preference."
      );

    } finally {

      setPrivacySaving(false);

    }

  }

  // ==========================================================
  // PRIVACY SETTING DISPLAY NAME
  // ==========================================================

  function getPrivacySettingName(
    key
  ) {

    switch (key) {

      case "profileVisible":
        return "Public Profile";

      case "analytics":
        return "Usage Analytics";

      case "twoFactor":
        return "Two-Factor Authentication";

      default:
        return "Privacy setting";

    }

  }

  // ==========================================================
  // CLEAR CACHE
  // ==========================================================

  async function handleClearCache() {

    try {

      console.log(
        "🧹 Clearing EduBridgeAI cache..."
      );

      // ------------------------------------------------------
      // CLEAR CACHE API STORAGE
      // ------------------------------------------------------

      if (
        "caches" in window
      ) {

        try {

          const cacheNames =
            await caches.keys();

          await Promise.all(
            cacheNames.map(
              (cacheName) =>
                caches.delete(
                  cacheName
                )
            )
          );

          console.log(
            "✅ Cache Storage cleared."
          );

        } catch (error) {

          console.warn(
            "Cache Storage could not be completely cleared:",
            error
          );

        }

      }

      // ------------------------------------------------------
      // CLEAR SESSION STORAGE
      // ------------------------------------------------------

      try {

        sessionStorage.clear();

        console.log(
          "✅ Session Storage cleared."
        );

      } catch (error) {

        console.warn(
          "Session Storage could not be cleared:",
          error
        );

      }

      // ------------------------------------------------------
      // CLEAR APPLICATION CACHE KEYS
      // ------------------------------------------------------

      try {

        const applicationKeys = [];

        for (
          let i = 0;
          i < localStorage.length;
          i++
        ) {

          const key =
            localStorage.key(i);

          if (!key) {
            continue;
          }

          const lowerKey =
            key.toLowerCase();

          const isApplicationCache =
            lowerKey.includes(
              "edubridge"
            ) &&
            (
              lowerKey.includes("cache") ||
              lowerKey.includes("temp") ||
              lowerKey.includes("draft")
            );

          if (
            isApplicationCache
          ) {

            applicationKeys.push(
              key
            );

          }

        }

        applicationKeys.forEach(
          (key) => {

            localStorage.removeItem(
              key
            );

          }
        );

        console.log(
          "🧹 Application cache keys cleared:",
          applicationKeys
        );

      } catch (error) {

        console.warn(
          "Some application cache data could not be cleared:",
          error
        );

      }

      // ------------------------------------------------------
      // SUCCESS
      // ------------------------------------------------------

      toast.success(
        "EduBridgeAI cache cleared successfully.",
        {
          duration: 2200,
        }
      );

      console.log(
        "✅ EduBridgeAI cache clearing completed."
      );

      // ------------------------------------------------------
      // RELOAD PAGE
      // ------------------------------------------------------

      setTimeout(() => {

        window.location.reload();

      }, 800);

    } catch (error) {

      console.error(
        "❌ Failed to clear cache:",
        error
      );

      toast.error(
        "Unable to clear cache."
      );

    }

  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (

    <div
      className="
        min-h-screen
        bg-slate-50
        dark:bg-slate-950
        transition-colors
      "
    >

      {/* =====================================================
          SIDEBAR
      ====================================================== */}

      {showSidebar && <Sidebar />}

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <main
        className={`
          flex-1
          ml-0
          ${showSidebar ? "lg:ml-72" : ""}
          min-h-screen
        `}
      >

        <div
          className="
            max-w-7xl
            mx-auto
            px-5
            sm:px-8
            py-8
            sm:py-10
            lg:py-12
          "
        >

          {/* =================================================
              HEADER
          ================================================= */}

          <div
            className="
              flex
              flex-col
              lg:flex-row
              lg:items-end
              lg:justify-between
              gap-6
              mb-10
            "
          >

            <div>

              <div
                className="
                  flex
                  items-center
                  gap-3
                  mb-4
                "
              >

                <div
                  className="
                    w-12
                    h-12
                    rounded-2xl
                    bg-gradient-to-br
                    from-blue-500
                    to-purple-600
                    flex
                    items-center
                    justify-center
                    shadow-lg
                    shadow-blue-500/20
                    text-2xl
                  "
                >
                  ⚙️
                </div>

                <div>

                  <p
                    className="
                      text-xs
                      font-bold
                      tracking-[0.25em]
                      text-blue-600
                      dark:text-blue-400
                      uppercase
                    "
                  >
                    EduBridgeAI
                  </p>

                  <p
                    className="
                      text-sm
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Account & Preferences
                  </p>

                </div>

              </div>

              <h1
                className="
                  text-4xl
                  md:text-5xl
                  font-extrabold
                  tracking-tight
                  text-slate-900
                  dark:text-white
                "
              >

                Settings

                <span
                  className="
                    ml-2
                    bg-gradient-to-r
                    from-blue-500
                    to-purple-600
                    bg-clip-text
                    text-transparent
                  "
                >
                  ⚙️
                </span>

              </h1>

              <p
                className="
                  mt-3
                  max-w-2xl
                  text-base
                  md:text-lg
                  leading-8
                  text-slate-600
                  dark:text-slate-400
                "
              >
                Customize your EduBridgeAI experience, manage your account,
                control notifications, and personalize how AI supports your
                admission journey.
              </p>

            </div>

            {/* SIDEBAR TOGGLE */}

            <button
              type="button"
              onClick={() => setShowSidebar((previous) => !previous)}
              className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {showSidebar ? "← Hide Sidebar" : "☰ Show Sidebar"}
            </button>

            {/* ===============================================
                STATUS
            ================================================ */}

            <div
              className="
                flex
                items-center
                gap-4
                rounded-2xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900/80
                px-5
                py-4
                shadow-sm
              "
            >

              <div
                className="
                  w-3
                  h-3
                  rounded-full
                  bg-emerald-500
                  shadow-[0_0_12px_rgba(16,185,129,0.7)]
                "
              />

              <div>

                <p
                  className="
                    text-xs
                    uppercase
                    tracking-wider
                    font-semibold
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  System Status
                </p>

                <p
                  className="
                    font-bold
                    text-emerald-500
                  "
                >
                  All systems operational
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              HERO
          ================================================= */}

          <div
            className="
              relative
              overflow-hidden
              rounded-[2rem]
              bg-gradient-to-r
              from-blue-600
              via-indigo-600
              to-purple-700
              p-8
              md:p-10
              mb-10
              shadow-2xl
              shadow-blue-900/20
            "
          >

            <div
              className="
                absolute
                -right-20
                -top-24
                w-72
                h-72
                rounded-full
                bg-white/10
                blur-2xl
              "
            />

            <div
              className="
                absolute
                -left-20
                -bottom-32
                w-80
                h-80
                rounded-full
                bg-purple-400/20
                blur-3xl
              "
            />

            <div
              className="
                relative
                z-10
              "
            >

              <div
                className="
                  flex
                  flex-col
                  lg:flex-row
                  lg:items-center
                  lg:justify-between
                  gap-8
                "
              >

                <div
                  className="
                    max-w-3xl
                  "
                >

                  <p
                    className="
                      text-blue-100
                      font-semibold
                      uppercase
                      tracking-widest
                      text-sm
                    "
                  >
                    Personalize your experience
                  </p>

                  <h2
                    className="
                      text-3xl
                      md:text-4xl
                      font-extrabold
                      text-white
                      mt-3
                    "
                  >
                    Make EduBridgeAI work for you.
                  </h2>

                  <p
                    className="
                      text-blue-100
                      mt-4
                      text-base
                      md:text-lg
                      leading-8
                    "
                  >
                    Control your appearance, notifications, AI preferences,
                    privacy, account settings, and storage from one place.
                  </p>

                </div>

                <div
                  className="
                    shrink-0
                    w-28
                    h-28
                    md:w-32
                    md:h-32
                    rounded-3xl
                    bg-white/10
                    border
                    border-white/20
                    backdrop-blur-sm
                    flex
                    items-center
                    justify-center
                    text-6xl
                    shadow-xl
                  "
                >
                  ⚙️
                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              PREFERENCES HEADER
          ================================================= */}

          <div
            className="
              flex
              items-center
              gap-4
              mb-6
            "
          >

            <div
              className="
                h-10
                w-1.5
                rounded-full
                bg-gradient-to-b
                from-blue-500
                to-purple-600
              "
            />

            <div>

              <h2
                className="
                  text-2xl
                  font-bold
                  text-slate-900
                  dark:text-white
                "
              >
                Preferences
              </h2>

              <p
                className="
                  text-sm
                  text-slate-500
                  dark:text-slate-400
                  mt-1
                "
              >
                Configure how EduBridgeAI looks and behaves.
              </p>

            </div>

          </div>

          {/* =================================================
              SETTINGS GRID
          ================================================= */}

          <div
            className="
              grid
              xl:grid-cols-2
              gap-8
            "
          >

            {/* ===============================================
                APPEARANCE
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              <AppearanceSettings />

            </div>

            {/* ===============================================
                NOTIFICATIONS
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              {notificationsLoading ? (

                <div
                  className="p-8"
                >

                  <div
                    className="
                      flex
                      items-center
                      gap-3
                    "
                  >

                    <div
                      className="
                        h-10
                        w-10
                        rounded-xl
                        bg-blue-100
                        dark:bg-blue-900/30
                        animate-pulse
                      "
                    />

                    <div
                      className="space-y-2"
                    >

                      <div
                        className="
                          h-4
                          w-40
                          rounded
                          bg-slate-200
                          dark:bg-slate-700
                          animate-pulse
                        "
                      />

                      <div
                        className="
                          h-3
                          w-64
                          rounded
                          bg-slate-200
                          dark:bg-slate-700
                          animate-pulse
                        "
                      />

                    </div>

                  </div>

                </div>

              ) : (

                <NotificationSettings
                  settings={
                    notificationSettings
                  }
                  toggle={
                    handleNotificationToggle
                  }
                  saving={
                    notificationsSaving
                  }
                />

              )}

            </div>

            {/* ===============================================
                AI SETTINGS
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              <AISettings />

            </div>

            {/* ===============================================
                ACCOUNT
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              <AccountCard />

            </div>

            {/* ===============================================
                PRIVACY
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              {privacyLoading ? (

                <div
                  className="p-8"
                >

                  <div
                    className="space-y-6"
                  >

                    <div
                      className="
                        h-6
                        w-48
                        rounded
                        bg-slate-200
                        dark:bg-slate-700
                        animate-pulse
                      "
                    />

                    <div
                      className="
                        h-16
                        w-full
                        rounded-xl
                        bg-slate-200
                        dark:bg-slate-700
                        animate-pulse
                      "
                    />

                    <div
                      className="
                        h-16
                        w-full
                        rounded-xl
                        bg-slate-200
                        dark:bg-slate-700
                        animate-pulse
                      "
                    />

                    <div
                      className="
                        h-16
                        w-full
                        rounded-xl
                        bg-slate-200
                        dark:bg-slate-700
                        animate-pulse
                      "
                    />

                  </div>

                </div>

              ) : (

                <PrivacyCard
                  settings={
                    privacySettings
                  }
                  toggleSetting={
                    handlePrivacyToggle
                  }
                  saving={
                    privacySaving ||
                    mfaLoading
                  }
                />

              )}

            </div>

            {/* ===============================================
                STORAGE
            ================================================ */}

            <div
              className="
                rounded-3xl
                border
                border-slate-200
                dark:border-slate-800
                bg-white
                dark:bg-slate-900
                shadow-xl
                shadow-slate-200/40
                dark:shadow-black/20
                overflow-hidden
                transition
                duration-300
                hover:shadow-2xl
              "
            >

              <StorageCard
                onClearCache={
                  handleClearCache
                }
              />

            </div>

          </div>

          {/* =================================================
              ACCOUNT MANAGEMENT
          ================================================= */}

          <div
            className="mt-10"
          >

            <div
              className="
                flex
                items-center
                gap-4
                mb-6
              "
            >

              <div
                className="
                  h-10
                  w-1.5
                  rounded-full
                  bg-red-500
                "
              />

              <div>

                <h2
                  className="
                    text-2xl
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  Account Management
                </h2>

                <p
                  className="
                    text-sm
                    text-slate-500
                    dark:text-slate-400
                    mt-1
                  "
                >
                  Important actions related to your EduBridgeAI account.
                </p>

              </div>

            </div>

            <div
              className="
                rounded-3xl
                border
                border-red-200
                dark:border-red-900/50
                bg-white
                dark:bg-slate-900
                shadow-xl
                overflow-hidden
              "
            >

              <DangerZone />

            </div>

          </div>

          {/* =================================================
              FOOTER
          ================================================= */}

          <div
            className="
              mt-10
              rounded-3xl
              border
              border-slate-200
              dark:border-slate-800
              bg-white
              dark:bg-slate-900
              p-8
              text-center
              shadow-lg
            "
          >

            <div
              className="
                w-12
                h-12
                rounded-2xl
                mx-auto
                mb-4
                bg-gradient-to-br
                from-blue-500
                to-purple-600
                flex
                items-center
                justify-center
                text-xl
              "
            >
              ✨
            </div>

            <h3
              className="
                text-xl
                font-bold
                text-slate-900
                dark:text-white
              "
            >
              EduBridgeAI
            </h3>

            <p
              className="
                mt-2
                text-slate-500
                dark:text-slate-400
              "
            >
              Your AI-powered college admission companion.
            </p>

            <div
              className="
                flex
                flex-wrap
                justify-center
                gap-6
                mt-5
                text-sm
                text-slate-400
              "
            >

              <span>
                🤖 AI Guidance
              </span>

              <span>
                🎓 University Research
              </span>

              <span>
                💰 Scholarships
              </span>

              <span>
                📄 Application Support
              </span>

            </div>

          </div>

          {/* =================================================
              BOTTOM SPACE
          ================================================= */}

          <div
            className="h-8"
          />

        </div>

      </main>

      {/* =====================================================
          TOTP MFA SETUP MODAL
      ====================================================== */}

      {showMfaSetup && (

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
              shadow-2xl
              border
              border-slate-200
              dark:border-slate-700
              p-7
              sm:p-8
            "
          >

            {/* ===============================================
                MODAL HEADER
            ================================================ */}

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
                  Protect your EduBridgeAI account with an authenticator
                  app such as Google Authenticator or Microsoft Authenticator.
                  No SMS or phone-number charges are used.
                </p>

              </div>

              <button
                type="button"
                onClick={resetMfaSetup}
                disabled={mfaLoading}
                className="
                  shrink-0
                  w-9
                  h-9
                  rounded-xl
                  text-slate-500
                  hover:bg-slate-100
                  dark:hover:bg-slate-800
                  transition
                "
              >
                ✕
              </button>

            </div>

            {/* ===============================================
                TOTP SETUP
            ================================================ */}

            {mfaStep === "verify" && (

              <div
                className="mt-7"
              >

                <div
                  className="
                    rounded-2xl
                    bg-blue-50
                    dark:bg-blue-950/30
                    border
                    border-blue-200
                    dark:border-blue-900
                    p-5
                  "
                >

                  <p
                    className="
                      text-sm
                      font-bold
                      text-blue-800
                      dark:text-blue-200
                    "
                  >
                    1. Scan this QR code
                  </p>

                  <p
                    className="
                      mt-2
                      text-sm
                      leading-6
                      text-blue-700
                      dark:text-blue-300
                    "
                  >
                    Open your authenticator app, choose to add a new account,
                    and scan the QR code below.
                  </p>

                </div>

                <div
                  className="
                    mt-6
                    flex
                    justify-center
                  "
                >

                  {mfaQrCodeDataUrl ? (

                    <div
                      className="
                        rounded-2xl
                        bg-white
                        p-4
                        shadow-lg
                        border
                        border-slate-200
                      "
                    >

                      <img
                        src={mfaQrCodeDataUrl}
                        alt="EduBridgeAI authenticator setup QR code"
                        className="w-56 h-56"
                      />

                    </div>

                  ) : (

                    <div
                      className="
                        w-56
                        h-56
                        rounded-2xl
                        bg-slate-100
                        dark:bg-slate-800
                        animate-pulse
                      "
                    />

                  )}

                </div>

                <div
                  className="
                    mt-6
                    rounded-2xl
                    border
                    border-slate-200
                    dark:border-slate-700
                    bg-slate-50
                    dark:bg-slate-800/60
                    p-5
                  "
                >

                  <p
                    className="
                      text-sm
                      font-bold
                      text-slate-800
                      dark:text-slate-200
                    "
                  >
                    Can't scan the QR code?
                  </p>

                  <p
                    className="
                      mt-2
                      text-xs
                      leading-5
                      text-slate-500
                      dark:text-slate-400
                    "
                  >
                    Add this setup key manually in your authenticator app.
                  </p>

                  <div
                    className="
                      mt-3
                      rounded-xl
                      bg-white
                      dark:bg-slate-950
                      border
                      border-slate-200
                      dark:border-slate-700
                      p-3
                      font-mono
                      text-xs
                      break-all
                      text-slate-700
                      dark:text-slate-300
                    "
                  >
                    {mfaSecretKey || "Generating setup key..."}
                  </div>

                </div>

                <div
                  className="
                    mt-6
                    rounded-2xl
                    bg-emerald-50
                    dark:bg-emerald-950/30
                    border
                    border-emerald-200
                    dark:border-emerald-900
                    p-5
                  "
                >

                  <p
                    className="
                      text-sm
                      font-bold
                      text-emerald-800
                      dark:text-emerald-200
                    "
                  >
                    2. Enter the 6-digit code
                  </p>

                  <p
                    className="
                      mt-2
                      text-xs
                      leading-5
                      text-emerald-700
                      dark:text-emerald-300
                    "
                  >
                    After adding EduBridgeAI, your authenticator app will
                    continuously generate a new 6-digit code.
                  </p>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="123456"
                    value={mfaVerificationCode}
                    onChange={(e) =>
                      setMfaVerificationCode(
                        e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 6)
                      )
                    }
                    disabled={mfaLoading}
                    className="
                      mt-4
                      w-full
                      text-center
                      tracking-[0.5em]
                      text-2xl
                      font-bold
                      rounded-xl
                      border-2
                      border-slate-300
                      dark:border-slate-700
                      bg-white
                      dark:bg-slate-950
                      text-slate-900
                      dark:text-white
                      p-4
                      outline-none
                      focus:border-emerald-500
                      focus:ring-2
                      focus:ring-emerald-200
                      dark:focus:ring-emerald-900
                      transition
                    "
                  />

                </div>

                <button
                  type="button"
                  onClick={completeMfaEnrollment}
                  disabled={
                    mfaLoading ||
                    mfaVerificationCode.length !== 6 ||
                    !mfaTotpSecret
                  }
                  className="
                    mt-6
                    w-full
                    rounded-xl
                    bg-emerald-600
                    hover:bg-emerald-700
                    disabled:bg-slate-400
                    text-white
                    p-4
                    font-bold
                    transition
                  "
                >
                  {mfaLoading
                    ? "Enabling Two-Factor Authentication..."
                    : "Verify & Enable 2FA"}
                </button>

                <button
                  type="button"
                  onClick={resetMfaSetup}
                  disabled={mfaLoading}
                  className="
                    mt-3
                    w-full
                    rounded-xl
                    border
                    border-slate-300
                    dark:border-slate-700
                    text-slate-600
                    dark:text-slate-300
                    p-4
                    font-semibold
                    hover:bg-slate-50
                    dark:hover:bg-slate-800
                    transition
                  "
                >
                  Cancel
                </button>

              </div>

            )}

            {/* ===============================================
                SECURITY NOTE
            ================================================ */}

            <div
              className="
                mt-6
                rounded-xl
                bg-slate-50
                dark:bg-slate-800/60
                border
                border-slate-200
                dark:border-slate-700
                p-4
              "
            >

              <p
                className="
                  text-xs
                  leading-6
                  text-slate-500
                  dark:text-slate-400
                "
              >
                🔒 EduBridgeAI uses Firebase Authentication TOTP MFA.
                The authenticator app generates the verification code locally,
                so this flow does not send SMS messages or require an SMS
                verification service.
              </p>

            </div>

          </div>

        </div>

      )}

    </div>

  );

}