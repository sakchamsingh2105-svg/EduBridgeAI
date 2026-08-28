import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

// ============================================================
// DEFAULT SETTINGS
// ============================================================

export const DEFAULT_NOTIFICATION_SETTINGS = {
  emailNotifications: true,
  deadlineReminders: true,
  scholarshipAlerts: true,
  weeklyReports: true,
  aiSuggestions: true,
};

// ============================================================
// NOTIFICATION TYPES
//
// These are the types used by the application when deciding
// whether a notification should be created.
// ============================================================

export const NOTIFICATION_TYPES = {
  EMAIL: "email",
  DEADLINE: "deadline",
  SCHOLARSHIP: "scholarship",
  WEEKLY_REPORT: "weeklyReport",
  AI_SUGGESTION: "aiSuggestion",
};

// ============================================================
// GET NOTIFICATION SETTINGS
// ============================================================

export async function getNotificationSettings(uid = null) {
  const userId = uid || auth.currentUser?.uid;

  if (!userId) {
    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
    };
  }

  try {
    const settingsRef = doc(
      db,
      "users",
      userId,
      "settings",
      "notifications"
    );

    const snapshot = await getDoc(settingsRef);

    if (!snapshot.exists()) {
      return {
        ...DEFAULT_NOTIFICATION_SETTINGS,
      };
    }

    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...snapshot.data(),
    };
  } catch (error) {
    console.error(
      "Failed to load notification settings:",
      error
    );

    return {
      ...DEFAULT_NOTIFICATION_SETTINGS,
    };
  }
}

// ============================================================
// SAVE ALL NOTIFICATION SETTINGS
// ============================================================

export async function saveNotificationSettings(
  settings,
  uid = null
) {
  const userId = uid || auth.currentUser?.uid;

  if (!userId) {
    throw new Error(
      "User is not authenticated."
    );
  }

  const settingsRef = doc(
    db,
    "users",
    userId,
    "settings",
    "notifications"
  );

  const cleanedSettings = {
    emailNotifications: Boolean(
      settings?.emailNotifications
    ),

    deadlineReminders: Boolean(
      settings?.deadlineReminders
    ),

    scholarshipAlerts: Boolean(
      settings?.scholarshipAlerts
    ),

    weeklyReports: Boolean(
      settings?.weeklyReports
    ),

    aiSuggestions: Boolean(
      settings?.aiSuggestions
    ),

    updatedAt: serverTimestamp(),
  };

  await setDoc(
    settingsRef,
    cleanedSettings,
    {
      merge: true,
    }
  );

  return {
    ...DEFAULT_NOTIFICATION_SETTINGS,
    ...cleanedSettings,
  };
}

// ============================================================
// UPDATE ONE SETTING
// ============================================================

export async function updateNotificationSetting(
  key,
  value,
  uid = null
) {
  const userId = uid || auth.currentUser?.uid;

  if (!userId) {
    throw new Error(
      "User is not authenticated."
    );
  }

  const allowedKeys = [
    "emailNotifications",
    "deadlineReminders",
    "scholarshipAlerts",
    "weeklyReports",
    "aiSuggestions",
  ];

  if (!allowedKeys.includes(key)) {
    throw new Error(
      `Invalid notification setting: ${key}`
    );
  }

  const settingsRef = doc(
    db,
    "users",
    userId,
    "settings",
    "notifications"
  );

  const booleanValue = Boolean(value);

  await setDoc(
    settingsRef,
    {
      [key]: booleanValue,
      updatedAt: serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  return {
    key,
    value: booleanValue,
  };
}

// ============================================================
// CHECK WHETHER A NOTIFICATION TYPE IS ENABLED
//
// This is the important addition.
//
// Other parts of EduBridgeAI can call:
//
// await isNotificationEnabled("scholarship")
//
// before creating a scholarship notification.
//
// ============================================================

export async function isNotificationEnabled(
  notificationType,
  uid = null
) {
  const settings =
    await getNotificationSettings(uid);

  switch (notificationType) {
    case NOTIFICATION_TYPES.EMAIL:
      return settings.emailNotifications;

    case NOTIFICATION_TYPES.DEADLINE:
      return settings.deadlineReminders;

    case NOTIFICATION_TYPES.SCHOLARSHIP:
      return settings.scholarshipAlerts;

    case NOTIFICATION_TYPES.WEEKLY_REPORT:
      return settings.weeklyReports;

    case NOTIFICATION_TYPES.AI_SUGGESTION:
      return settings.aiSuggestions;

    default:
      // Unknown notification types are allowed by default.
      //
      // This prevents older features from unexpectedly
      // breaking because they use a notification category
      // that has not yet been added to Settings.
      return true;
  }
}

// ============================================================
// CHECK WHETHER A NOTIFICATION SHOULD BE CREATED
//
// Alias/helper with a clearer name for feature components.
//
// Example:
//
// const allowed =
//   await shouldCreateNotification("scholarship");
//
// if (!allowed) {
//   return;
// }
//
// ============================================================

export async function shouldCreateNotification(
  notificationType,
  uid = null
) {
  return isNotificationEnabled(
    notificationType,
    uid
  );
}

// ============================================================
// GET ALL SETTINGS + USER ID
//
// Useful for future settings/dashboard functionality.
// ============================================================

export async function getNotificationSettingsWithUser(
  uid = null
) {
  const userId = uid || auth.currentUser?.uid;

  const settings =
    await getNotificationSettings(userId);

  return {
    uid: userId || null,
    settings,
  };
}