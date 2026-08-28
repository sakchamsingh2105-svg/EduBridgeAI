import { auth, db } from "../firebase";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

// ============================================================
// DEFAULT AI SETTINGS
// ============================================================

export const DEFAULT_AI_SETTINGS = {
  model: "Gemini 2.5 Flash",
  responseLength: "Balanced",
  creativity: "Medium",
  autoSave: true,
};

// ============================================================
// VALID VALUES
// ============================================================

const VALID_MODELS = [
  "Gemini 2.5 Flash",
  "GPT",
  "Auto Select",
];

const VALID_RESPONSE_LENGTHS = [
  "Short",
  "Balanced",
  "Detailed",
];

const VALID_CREATIVITY = [
  "Low",
  "Medium",
  "High",
];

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
// NORMALIZE SETTINGS
// ============================================================

function normalizeAISettings(settings = {}) {
  const model =
    VALID_MODELS.includes(
      settings?.model
    )
      ? settings.model
      : DEFAULT_AI_SETTINGS.model;

  const responseLength =
    VALID_RESPONSE_LENGTHS.includes(
      settings?.responseLength
    )
      ? settings.responseLength
      : DEFAULT_AI_SETTINGS.responseLength;

  const creativity =
    VALID_CREATIVITY.includes(
      settings?.creativity
    )
      ? settings.creativity
      : DEFAULT_AI_SETTINGS.creativity;

  const autoSave =
    typeof settings?.autoSave === "boolean"
      ? settings.autoSave
      : DEFAULT_AI_SETTINGS.autoSave;

  return {
    model,
    responseLength,
    creativity,
    autoSave,
  };
}

// ============================================================
// GET AI SETTINGS
// ============================================================

export async function getAISettings(
  uid = null
) {
  const userId =
    getUserId(uid);

  const userRef =
    doc(
      db,
      "users",
      userId
    );

  const snapshot =
    await getDoc(userRef);

  // ----------------------------------------------------------
  // USER DOCUMENT DOES NOT EXIST
  // ----------------------------------------------------------

  if (!snapshot.exists()) {
    return {
      ...DEFAULT_AI_SETTINGS,
    };
  }

  // ----------------------------------------------------------
  // READ USER DATA
  // ----------------------------------------------------------

  const data =
    snapshot.data();

  const savedSettings =
    data?.settings?.ai || {};

  // ----------------------------------------------------------
  // NORMALIZE
  // ----------------------------------------------------------

  return normalizeAISettings(
    savedSettings
  );
}

// ============================================================
// SAVE AI SETTINGS
// ============================================================

export async function saveAISettings(
  settings,
  uid = null
) {
  const userId =
    getUserId(uid);

  // ----------------------------------------------------------
  // CLEAN AND VALIDATE
  // ----------------------------------------------------------

  const cleanedSettings =
    normalizeAISettings(
      settings
    );

  // ----------------------------------------------------------
  // USER DOCUMENT
  // ----------------------------------------------------------

  const userRef =
    doc(
      db,
      "users",
      userId
    );

  // ----------------------------------------------------------
  // SAVE TO FIRESTORE
  //
  // users/{uid}/settings/ai
  // ----------------------------------------------------------

  await setDoc(
    userRef,
    {
      settings: {
        ai: cleanedSettings,
      },
    },
    {
      merge: true,
    }
  );

  console.log(
    "✅ AI settings saved:",
    cleanedSettings
  );

  return cleanedSettings;
}