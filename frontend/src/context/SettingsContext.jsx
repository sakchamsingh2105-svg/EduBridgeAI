import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../firebase";

import {
  DEFAULT_SETTINGS,
  getSettings,
  saveSettings,
  resetSettings as resetFirestoreSettings,
} from "../services/settingsService";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  /*
   * --------------------------------------------------
   * LOAD SETTINGS WHEN USER AUTHENTICATES
   * --------------------------------------------------
   */

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (mounted) {
          setSettings(DEFAULT_SETTINGS);
          setLoading(false);
        }

        return;
      }

      try {
        if (mounted) {
          setLoading(true);
        }

        const savedSettings = await getSettings(user.uid);

        if (mounted) {
          setSettings(savedSettings);
        }
      } catch (error) {
        console.error("Failed to load settings:", error);

        if (mounted) {
          setSettings(DEFAULT_SETTINGS);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  /*
   * --------------------------------------------------
   * UPDATE ONE SETTING
   * --------------------------------------------------
   */

  async function updateSetting(section, key, value) {
    if (!auth.currentUser) {
      return;
    }

    const previousSettings = settings;

    const updatedSettings = {
      ...settings,

      [section]: {
        ...settings[section],
        [key]: value,
      },
    };

    // Optimistic UI update
    setSettings(updatedSettings);

    try {
      setSaving(true);

      await saveSettings(auth.currentUser.uid, updatedSettings);
    } catch (error) {
      console.error("Failed to save setting:", error);

      // Roll back if Firestore fails
      setSettings(previousSettings);

      throw error;
    } finally {
      setSaving(false);
    }
  }

  /*
   * --------------------------------------------------
   * UPDATE AN ENTIRE SECTION
   * --------------------------------------------------
   */

  async function updateSection(section, values) {
    if (!auth.currentUser) {
      return;
    }

    const previousSettings = settings;

    const updatedSettings = {
      ...settings,

      [section]: {
        ...settings[section],
        ...values,
      },
    };

    setSettings(updatedSettings);

    try {
      setSaving(true);

      await saveSettings(auth.currentUser.uid, updatedSettings);
    } catch (error) {
      console.error("Failed to save settings:", error);

      setSettings(previousSettings);

      throw error;
    } finally {
      setSaving(false);
    }
  }

  /*
   * --------------------------------------------------
   * RESET ALL SETTINGS
   * --------------------------------------------------
   */

  async function resetSettings() {
    if (!auth.currentUser) {
      return;
    }

    const previousSettings = settings;

    try {
      setSaving(true);

      const defaultSettings = await resetFirestoreSettings(
        auth.currentUser.uid
      );

      setSettings({
        ...DEFAULT_SETTINGS,
        ...defaultSettings,
      });
    } catch (error) {
      console.error("Failed to reset settings:", error);

      setSettings(previousSettings);

      throw error;
    } finally {
      setSaving(false);
    }
  }

  /*
   * --------------------------------------------------
   * REFRESH SETTINGS
   * --------------------------------------------------
   */

  async function refreshSettings() {
    if (!auth.currentUser) {
      setSettings(DEFAULT_SETTINGS);
      return;
    }

    try {
      setLoading(true);

      const savedSettings = await getSettings(auth.currentUser.uid);

      setSettings(savedSettings);
    } catch (error) {
      console.error("Failed to refresh settings:", error);

      throw error;
    } finally {
      setLoading(false);
    }
  }

  /*
   * --------------------------------------------------
   * MEMOIZED CONTEXT VALUE
   * --------------------------------------------------
   */

  const value = useMemo(
    () => ({
      settings,

      loading,
      saving,

      updateSetting,
      updateSection,

      resetSettings,
      refreshSettings,
    }),
    [settings, loading, saving]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

/*
 * --------------------------------------------------
 * CUSTOM HOOK
 * --------------------------------------------------
 */

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettings must be used inside a SettingsProvider."
    );
  }

  return context;
}