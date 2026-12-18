import { useFonts } from "expo-font";

const LARGE_FONT_OFFSET = 4;
const NARROW_SCREEN_WIDTH = 400;
const LINE_HEIGHT_RATIO = 1.35;

export const fontOffset = (fontSizeId) => (fontSizeId === "large" ? LARGE_FONT_OFFSET : 0);

export const bodyFontSize = (screenWidth, fontSizeId) =>
  (screenWidth < NARROW_SCREEN_WIDTH ? 15 : 17) + fontOffset(fontSizeId);

// Line height that grows with the font size so descenders (g, j, ç) are not clipped.
// `min` keeps the original look at the default size.
export const lineHeightFor = (fontSize, min = 0) => Math.max(min, Math.round(fontSize * LINE_HEIGHT_RATIO));

// Loads the sitelen pona glyph font; expo-font caches it across components.
export const useGlyphFont = () => {
  const [fontsLoaded] = useFonts({ "sitelen-pona": require("../assets/fonts/linja-pona.otf") });
  return fontsLoaded;
};
