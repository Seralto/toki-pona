import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { glyphOf } from "../utils/glyph";
import { fontOffset, bodyFontSize, lineHeightFor } from "../utils/typography";

const Translation = ({ word, text, screenWidth, fontSizeId, fontsLoaded, theme }) => {
  const fo = fontOffset(fontSizeId);
  const fontSize = bodyFontSize(screenWidth, fontSizeId);
  const th = theme ?? {};

  const glyph = glyphOf(word);

  return (
    <View style={[styles.row, { backgroundColor: th.surface ?? th.cardBg, borderColor: th.surfaceBorder }]}>
      {/* Glyph */}
      {fontsLoaded && (
        <Text style={[styles.glyph, { color: th.accent }]}>{glyph}</Text>
      )}

      {/* Word + definition */}
      <View style={styles.textBlock}>
        <Text style={[styles.word, { fontSize, color: th.accent }]}>{word}</Text>
        <Text style={{ fontSize: fontSize - 1, lineHeight: lineHeightFor(fontSize - 1, 20), color: th.textMuted }}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    marginBottom: 12,
    width: "100%",
  },
  glyph:      { fontFamily: "sitelen-pona", fontSize: 36, width: 44, textAlign: "center", color: "#fff" },
  textBlock:  { flex: 1 },
  word:       { fontWeight: "600", marginBottom: 3 },
});

export default Translation;
