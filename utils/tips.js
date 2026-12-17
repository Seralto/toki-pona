import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import { initConnection, fetchProducts } from "expo-iap";

// Consumable in-app products, created in Play Console (Monetize → In-app products).
export const TIP_SKUS = ["tip_small", "tip_medium", "tip_large"];

// The native module is absent in Expo Go and in builds made before expo-iap was added.
export const IAP_AVAILABLE = Platform.OS === "android" && requireOptionalNativeModule("ExpoIap") != null;

const OPENS_KEY = "@TokiPona:tipOpens";
const LAST_SHOWN_KEY = "@TokiPona:tipLastShownOpen";
const SNOOZE_KEY = "@TokiPona:tipSnoozeUntil";
const DONE_KEY = "@TokiPona:tipDone";

const MIN_OPENS = 5;
const OPENS_BETWEEN_PROMPTS = 15;
const SNOOZE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

let openRegistered = null;
let shownThisSession = false;
let dismissedThisSession = false;
let availability = null;

const readInt = async (key) => parseInt(await AsyncStorage.getItem(key), 10);

export const registerAppOpen = () => {
  openRegistered ??= (async () => {
    const opens = (await readInt(OPENS_KEY)) || 0;
    await AsyncStorage.setItem(OPENS_KEY, String(opens + 1));
  })();
  return openRegistered;
};

// True once the Play Store returns at least one tip product. Cached for the session.
const checkTipsAvailable = () => {
  if (!IAP_AVAILABLE) return Promise.resolve(__DEV__);
  availability ??= (async () => {
    try {
      await initConnection();
      const products = await fetchProducts({ skus: TIP_SKUS, type: "in-app" });
      return (products?.length ?? 0) > 0;
    } catch (_) {
      return false;
    }
  })();
  return availability;
};

export const shouldShowTipPrompt = async () => {
  await registerAppOpen();
  if (dismissedThisSession) return false;
  if (await AsyncStorage.getItem(DONE_KEY)) return false;
  if (!(await checkTipsAvailable())) return false;
  if (shownThisSession) return true;
  // In development, ignore the pacing rules so the banner can be reviewed.
  if (__DEV__) return true;

  const opens = (await readInt(OPENS_KEY)) || 0;
  const lastShown = await readInt(LAST_SHOWN_KEY);
  const snoozeUntil = (await readInt(SNOOZE_KEY)) || 0;

  if (opens < MIN_OPENS) return false;
  if (Date.now() < snoozeUntil) return false;
  if (!Number.isNaN(lastShown) && opens - lastShown < OPENS_BETWEEN_PROMPTS) return false;
  return true;
};

export const markTipPromptShown = async () => {
  shownThisSession = true;
  const opens = (await readInt(OPENS_KEY)) || 0;
  await AsyncStorage.setItem(LAST_SHOWN_KEY, String(opens));
};

export const snoozeTipPrompt = async () => {
  dismissedThisSession = true;
  await AsyncStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * DAY_MS));
};

// The user went to the support section: stop asking this session, keep the normal pacing.
export const hideTipPromptThisSession = () => {
  dismissedThisSession = true;
};

export const markTipDone = async () => {
  dismissedThisSession = true;
  await AsyncStorage.setItem(DONE_KEY, "1");
};
