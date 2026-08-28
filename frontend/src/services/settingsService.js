import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";

export const DEFAULT_SETTINGS = {
  appearance: {
    darkMode: false,
    animations: true,
    compactMode: false,
  },

  notifications: {
    emailNotifications: true,
    deadlineReminders: true,
    scholarshipAlerts: true,
    weeklyReports: true,
    aiSuggestions: true,
  },

  ai: {
    model: "Gemini 2.5 Flash",
    responseLength: "Balanced",
    creativity: "Medium",
    autoSave: true,
  },

  privacy: {
    profileVisible: false,
    analytics: true,
    twoFactor: false,
  },
};

function settingsRef(uid) {
  return doc(db, "users", uid, "settings", "preferences");
}

export async function getSettings(uid) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  const snapshot = await getDoc(settingsRef(uid));

  if (!snapshot.exists()) {
    return DEFAULT_SETTINGS;
  }

  const data = snapshot.data();

  return {
    ...DEFAULT_SETTINGS,

    ...data,

    appearance: {
      ...DEFAULT_SETTINGS.appearance,
      ...(data.appearance || {}),
    },

    notifications: {
      ...DEFAULT_SETTINGS.notifications,
      ...(data.notifications || {}),
    },

    ai: {
      ...DEFAULT_SETTINGS.ai,
      ...(data.ai || {}),
    },

    privacy: {
      ...DEFAULT_SETTINGS.privacy,
      ...(data.privacy || {}),
    },
  };
}

export async function saveSettings(uid, settings) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  await setDoc(
    settingsRef(uid),
    {
      ...settings,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );
}

export async function resetSettings(uid) {
  if (!uid) {
    throw new Error("User ID is required.");
  }

  await setDoc(
    settingsRef(uid),
    {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  return DEFAULT_SETTINGS;
}