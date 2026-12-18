import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { lineHeightFor } from "../utils/typography";
import { shouldShowTipPrompt, markTipPromptShown, snoozeTipPrompt, hideTipPromptThisSession } from "../utils/tips";

const TipBanner = ({ s, t, fo, onSupport }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    shouldShowTipPrompt().then((show) => {
      if (!active || !show) return;
      setVisible(true);
      markTipPromptShown();
    });
    return () => { active = false; };
  }, []);

  if (!visible) return null;

  const handleSupport = () => {
    hideTipPromptThisSession();
    onSupport();
  };

  const handleDismiss = () => {
    snoozeTipPrompt();
    setVisible(false);
  };

  return (
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.accentBorder }]}>
      <View style={styles.textRow}>
        <Ionicons name="cafe" size={26 + fo} color={t.link} />
        <Text style={[styles.text, { fontSize: 14 + fo, lineHeight: lineHeightFor(14 + fo, 21), color: t.textMuted }]}>
          {s.tipBannerText ?? "This app is free and has no ads. How about buying me a coffee?"}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={handleDismiss} style={styles.dismissBtn} activeOpacity={0.7}>
          <Text style={[styles.dismissText, { fontSize: 14 + fo, color: t.textMuted }]}>{s.tipBannerDismiss ?? "Not now"}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSupport} style={[styles.supportBtn, { backgroundColor: t.langBtnActiveBg, borderColor: t.accentBorder }]} activeOpacity={0.7}>
          <Text style={[styles.supportText, { fontSize: 14 + fo, color: t.text }]}>{s.tipBannerAction ?? "Support"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1.5, padding: 16, gap: 14, marginTop: 16 },
  textRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  text: { flex: 1, fontSize: 14 },
  actions: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 },
  dismissBtn: { paddingVertical: 10, paddingHorizontal: 14 },
  dismissText: { fontSize: 14, fontWeight: "500" },
  supportBtn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 12, borderWidth: 1.5 },
  supportText: { fontSize: 14, fontWeight: "600" },
});

export default TipBanner;
