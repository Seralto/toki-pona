import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { requireOptionalNativeModule } from "expo";
import { initConnection, fetchProducts } from "expo-iap";
import { MS_PER_DAY } from "./dailyStreak";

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

let openRegistered = null;
let opensCount = 0;
let shownThisSession = false;
let dismissedThisSession = false;
let availability = null;

const readInt = async (key) => parseInt(await AsyncStorage.getItem(key), 10);

export const registerAppOpen = () => {
  openRegistered ??= (async () => {
    opensCount = ((await readInt(OPENS_KEY)) || 0) + 1;
    await AsyncStorage.setItem(OPENS_KEY, String(opensCount));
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
  if (shownThisSession) return true;

  const [done, lastShownRaw, snoozeRaw] = await AsyncStorage.multiGet([DONE_KEY, LAST_SHOWN_KEY, SNOOZE_KEY]).then(
    (pairs) => pairs.map(([, value]) => value)
  );
  if (done) return false;

  // In development, ignore the pacing rules so the banner can be reviewed.
  if (!__DEV__) {
    const lastShown = parseInt(lastShownRaw, 10);
    if (opensCount < MIN_OPENS) return false;
    if (Date.now() < (parseInt(snoozeRaw, 10) || 0)) return false;
    if (!Number.isNaN(lastShown) && opensCount - lastShown < OPENS_BETWEEN_PROMPTS) return false;
  }

  // Last, because it opens a Play Billing connection.
  return checkTipsAvailable();
};

export const markTipPromptShown = async () => {
  shownThisSession = true;
  await AsyncStorage.setItem(LAST_SHOWN_KEY, String(opensCount));
};

export const snoozeTipPrompt = async () => {
  hideTipPromptThisSession();
  await AsyncStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * MS_PER_DAY));
};

// The user went to the support section: stop asking this session, keep the normal pacing.
export const hideTipPromptThisSession = () => {
  dismissedThisSession = true;
};

export const markTipDone = async () => {
  hideTipPromptThisSession();
  await AsyncStorage.setItem(DONE_KEY, "1");
};
