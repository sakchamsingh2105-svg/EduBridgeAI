import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

// ============================================================
// DEFAULT PRIVACY SETTINGS
// ============================================================

export const DEFAULT_PRIVACY_SETTINGS = {
  profileVisible: false,
  analytics: true,
  twoFactor: false,
};

// ============================================================
// GET USER ID
// ============================================================

function getUserId(uid = null) {
  const userId =
    uid ||
    auth.currentUser?.uid;

  if (!userId) {
    throw new Error(
      "User is not authenticated."
    );
  }

  return userId;
}

// ============================================================
// GET PRIVACY SETTINGS
// ============================================================

export async function getPrivacySettings(
  uid = null
) {
  const userId =
    getUserId(uid);

  const userRef = doc(
    db,
    "users",
    userId
  );

  const snapshot =
    await getDoc(userRef);

  if (!snapshot.exists()) {
    return {
      ...DEFAULT_PRIVACY_SETTINGS,
    };
  }

  const data =
    snapshot.data();

  const savedSettings =
    data?.settings?.privacy || {};

  return {
    ...DEFAULT_PRIVACY_SETTINGS,
    ...savedSettings,
  };
}

// ============================================================
// SAVE PRIVACY SETTINGS
// ============================================================

export async function savePrivacySettings(
  settings,
  uid = null
) {
  const userId =
    getUserId(uid);

  const cleanedSettings = {
    profileVisible:
      Boolean(
        settings?.profileVisible
      ),

    analytics:
      typeof settings?.analytics === "boolean"
        ? settings.analytics
        : DEFAULT_PRIVACY_SETTINGS.analytics,

    twoFactor:
      Boolean(
        settings?.twoFactor
      ),
  };

  const userRef = doc(
    db,
    "users",
    userId
  );

  await setDoc(
    userRef,
    {
      "settings.privacy":
        cleanedSettings,
    },
    {
      merge: true,
    }
  );

  return cleanedSettings;
}