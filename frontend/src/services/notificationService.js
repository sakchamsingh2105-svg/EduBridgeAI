import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  updateDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

// ============================================================
// CONSTANTS
// ============================================================

const NOTIFICATION_COLLECTION = "notifications";

// ============================================================
// GET USER ID
// ============================================================

function getUserId(uid = null) {
  const userId = uid || auth.currentUser?.uid;

  if (!userId) {
    throw new Error("User is not authenticated.");
  }

  return userId;
}

// ============================================================
// NOTIFICATION STYLES
// ============================================================

export const NOTIFICATION_STYLES = {
  Resume: {
    icon: "📄",
    color: "bg-emerald-500",
  },

  Essay: {
    icon: "📝",
    color: "bg-blue-500",
  },

  Scholarships: {
    icon: "💰",
    color: "bg-pink-500",
  },

  Deadlines: {
    icon: "⏰",
    color: "bg-red-500",
  },

  Interview: {
    icon: "🎤",
    color: "bg-purple-500",
  },

  Admissions: {
    icon: "🎓",
    color: "bg-indigo-500",
  },

  Profile: {
    icon: "👤",
    color: "bg-cyan-500",
  },

  AI: {
    icon: "🤖",
    color: "bg-violet-500",
  },

  "AI Suggestions": {
    icon: "✨",
    color: "bg-yellow-500",
  },

  System: {
    icon: "🔔",
    color: "bg-slate-500",
  },
};

// ============================================================
// COLLECTION REFERENCE
// ============================================================

function getNotificationCollection(uid = null) {
  const userId = getUserId(uid);

  return collection(
    db,
    "users",
    userId,
    NOTIFICATION_COLLECTION
  );
}

// ============================================================
// NORMALIZE NOTIFICATION
// ============================================================

function normalizeNotification(notificationDoc) {
  const data = notificationDoc.data();

  const read = Boolean(data.read);

  return {
    id: notificationDoc.id,

    title:
      data.title ||
      "EduBridgeAI Update",

    description:
      data.description ||
      "You have a new update from EduBridgeAI.",

    category:
      data.category ||
      "System",

    icon:
      data.icon ||
      NOTIFICATION_STYLES[data.category]?.icon ||
      NOTIFICATION_STYLES.System.icon,

    color:
      data.color ||
      NOTIFICATION_STYLES[data.category]?.color ||
      NOTIFICATION_STYLES.System.color,

    priority:
      data.priority ||
      "info",

    link:
      data.link ||
      null,

    read,

    // Backward compatibility
    new: !read,

    createdAt:
      data.createdAt ||
      null,

    // Used internally for duplicate prevention
    dedupeKey:
      data.dedupeKey ||
      null,
  };
}

// ============================================================
// SORT NOTIFICATIONS
// ============================================================

function sortNotifications(notifications) {
  return [...notifications].sort(
    (a, b) => {
      const aTime =
        a.createdAt?.toDate
          ? a.createdAt.toDate().getTime()
          : a.createdAt
          ? new Date(a.createdAt).getTime()
          : 0;

      const bTime =
        b.createdAt?.toDate
          ? b.createdAt.toDate().getTime()
          : b.createdAt
          ? new Date(b.createdAt).getTime()
          : 0;

      return bTime - aTime;
    }
  );
}

// ============================================================
// CREATE DETERMINISTIC DEDUPE KEY
// ============================================================

function createDedupeKey({
  title,
  description,
  category,
  link,
}) {
  return [
    category || "",
    title || "",
    description || "",
    link || "",
  ]
    .join("|")
    .trim()
    .toLowerCase();
}

// ============================================================
// CHECK WHETHER NOTIFICATION ALREADY EXISTS
// ============================================================

async function findExistingNotification(
  notificationCollection,
  dedupeKey
) {
  if (!dedupeKey) {
    return null;
  }

  try {
    const snapshot =
      await getDocs(
        notificationCollection
      );

    const existing =
      snapshot.docs.find((notificationDoc) => {
        const data =
          notificationDoc.data();

        return (
          data.dedupeKey ===
          dedupeKey
        );
      });

    return existing || null;
  } catch (error) {
    console.error(
      "Failed to check duplicate notification:",
      error
    );

    return null;
  }
}

// ============================================================
// CREATE NOTIFICATION
// ============================================================

export async function createNotification({
  title,
  description,
  category = "System",
  priority = "info",
  link = null,
  uid = null,

  // Optional manual duplicate prevention
  dedupeKey = null,

  // Allows callers to explicitly control duplicate behavior
  preventDuplicates = null,
}) {
  const notificationCollection =
    getNotificationCollection(uid);

  const style =
    NOTIFICATION_STYLES[category] ||
    NOTIFICATION_STYLES.System;

  // ==========================================================
  // DETERMINE IF THIS SHOULD BE DEDUPLICATED
  // ==========================================================

  const normalizedCategory =
    String(category || "")
      .trim()
      .toLowerCase();

  const isAINotification =
    normalizedCategory === "ai" ||
    normalizedCategory ===
      "ai suggestions" ||
    normalizedCategory.includes(
      "ai suggestion"
    );

  /*
   * AI recommendations should not be created repeatedly.
   *
   * Other notification types continue behaving normally
   * unless preventDuplicates=true is explicitly supplied.
   */

  const shouldPreventDuplicates =
    preventDuplicates !== null
      ? Boolean(preventDuplicates)
      : isAINotification;

  // ==========================================================
  // CREATE DEDUPE KEY
  // ==========================================================

  const finalDedupeKey =
    dedupeKey ||
    (shouldPreventDuplicates
      ? createDedupeKey({
          title,
          description,
          category,
          link,
        })
      : null);

  // ==========================================================
  // CHECK FOR EXISTING NOTIFICATION
  // ==========================================================

  if (
    shouldPreventDuplicates &&
    finalDedupeKey
  ) {
    const existing =
      await findExistingNotification(
        notificationCollection,
        finalDedupeKey
      );

    if (existing) {
      return normalizeNotification(
        existing
      );
    }
  }

  // ==========================================================
  // CREATE NEW NOTIFICATION
  // ==========================================================

  const notification = {
    title:
      title ||
      "EduBridgeAI Update",

    description:
      description ||
      "You have a new update from EduBridgeAI.",

    category,

    icon:
      style.icon,

    color:
      style.color,

    priority,

    link,

    // IMPORTANT
    read: false,

    // Backward compatibility
    new: true,

    // Used to prevent duplicate AI notifications
    ...(finalDedupeKey
      ? {
          dedupeKey:
            finalDedupeKey,
        }
      : {}),

    createdAt:
      serverTimestamp(),
  };

  const notificationRef =
    await addDoc(
      notificationCollection,
      notification
    );

  return {
    id: notificationRef.id,

    ...notification,

    new: true,
  };
}

// ============================================================
// GET NOTIFICATIONS
// ============================================================

export async function getNotifications(
  uid = null
) {
  const notificationCollection =
    getNotificationCollection(uid);

  /*
   * We intentionally do NOT use orderBy("createdAt")
   * here.
   *
   * This prevents older notification documents
   * without createdAt from disappearing.
   */

  const snapshot =
    await getDocs(
      notificationCollection
    );

  const notifications =
    snapshot.docs.map(
      normalizeNotification
    );

  return sortNotifications(
    notifications
  );
}

// ============================================================
// REAL-TIME NOTIFICATION LISTENER
// ============================================================

export function subscribeToNotifications(
  callback,
  onError = null,
  uid = null
) {
  const notificationCollection =
    getNotificationCollection(uid);

  return onSnapshot(
    notificationCollection,
    (snapshot) => {
      const notifications =
        snapshot.docs.map(
          normalizeNotification
        );

      callback(
        sortNotifications(
          notifications
        )
      );
    },
    (error) => {
      console.error(
        "Notification listener error:",
        error
      );

      if (onError) {
        onError(error);
      }
    }
  );
}

// ============================================================
// MARK ONE AS READ
// ============================================================

export async function markNotificationAsRead(
  notificationId,
  uid = null
) {
  const userId =
    getUserId(uid);

  const notificationRef =
    doc(
      db,
      "users",
      userId,
      NOTIFICATION_COLLECTION,
      notificationId
    );

  await updateDoc(
    notificationRef,
    {
      read: true,
      new: false,
    }
  );
}

// ============================================================
// MARK ALL AS READ
// ============================================================

export async function markAllNotificationsAsRead(
  uid = null
) {
  const userId =
    getUserId(uid);

  const notificationCollection =
    getNotificationCollection(
      userId
    );

  const snapshot =
    await getDocs(
      notificationCollection
    );

  if (snapshot.empty) {
    return;
  }

  const batch =
    writeBatch(db);

  snapshot.docs.forEach(
    (notificationDoc) => {
      const data =
        notificationDoc.data();

      if (!data.read) {
        batch.update(
          notificationDoc.ref,
          {
            read: true,
            new: false,
          }
        );
      }
    }
  );

  await batch.commit();
}

// ============================================================
// DELETE ONE
// ============================================================

export async function deleteNotification(
  notificationId,
  uid = null
) {
  const userId =
    getUserId(uid);

  const notificationRef =
    doc(
      db,
      "users",
      userId,
      NOTIFICATION_COLLECTION,
      notificationId
    );

  await deleteDoc(
    notificationRef
  );
}

// ============================================================
// DELETE ALL
// ============================================================

export async function clearAllNotifications(
  uid = null
) {
  const userId =
    getUserId(uid);

  const notificationCollection =
    getNotificationCollection(
      userId
    );

  const snapshot =
    await getDocs(
      notificationCollection
    );

  if (snapshot.empty) {
    return;
  }

  const batch =
    writeBatch(db);

  snapshot.docs.forEach(
    (notificationDoc) => {
      batch.delete(
        notificationDoc.ref
      );
    }
  );

  await batch.commit();
}