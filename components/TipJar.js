import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useIAP, isUserCancelledError } from "expo-iap";
import { TIP_SKUS, IAP_AVAILABLE, markTipDone } from "../utils/tips";
import SectionLabel from "./SectionLabel";
import { lineHeightFor } from "../utils/typography";

const TIP_META = {
  tip_small:  { icon: "cafe",       labelKey: "tipSmall",  fallback: "A coffee" },
  tip_medium: { icon: "fast-food",  labelKey: "tipMedium", fallback: "A snack"  },
  tip_large:  { icon: "restaurant", labelKey: "tipLarge",  fallback: "A lunch"  },
};

const TipJarView = ({ s, t, fo, tips, onTip, highlight }) => (
  <>
    <SectionLabel label={s.sectionSupport ?? "Support"} t={t} fo={fo} />
    <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.surfaceBorder }, highlight && { backgroundColor: t.langBtnActiveBg, borderColor: t.accentBorder }]}>
      <Text style={[styles.text, { fontSize: 14 + fo, lineHeight: lineHeightFor(14 + fo, 21), color: t.textMuted }]}>
        {s.supportText ?? "This app is free and has no ads. If it helps you, consider leaving a tip."}
      </Text>
      <View style={styles.row}>
        {tips.map((p) => {
          const meta = TIP_META[p.id];
          return (
          <TouchableOpacity
            key={p.id}
            style={[styles.tipBtn, { backgroundColor: t.langBtnBg }]}
            onPress={() => onTip(p.id)}
            activeOpacity={0.7}
          >
            <Ionicons name={meta.icon} size={26 + fo} color={t.link} />
            <Text style={[styles.tipLabel, { fontSize: 13 + fo, color: t.textMuted }]}>{s[meta.labelKey] ?? meta.fallback}</Text>
            <Text style={[styles.tipPrice, { fontSize: 15 + fo, color: t.text }]}>{p.displayPrice}</Text>
          </TouchableOpacity>
          );
        })}
      </View>
    </View>
  </>
);

const TipJarAndroid = ({ s, t, fo, highlight, showDialog }) => {
  const { connected, products, fetchProducts, requestPurchase, finishTransaction } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      await finishTransaction({ purchase, isConsumable: true });
      markTipDone();
      showDialog(s.tipThanksTitle ?? "Thank you!", s.tipThanksMessage ?? "Your support keeps the app free.");
    },
    onPurchaseError: (error) => {
      if (isUserCancelledError(error)) return;
      showDialog(s.tipErrorTitle ?? "Error", s.tipErrorMessage ?? "Could not complete the purchase.");
    },
  });

  useEffect(() => {
    if (connected) fetchProducts({ skus: TIP_SKUS, type: "in-app" });
  }, [connected]);

  const tips = TIP_SKUS.map((sku) => products.find((p) => p.id === sku)).filter(Boolean);
  if (tips.length === 0) return null;

  const handleTip = (sku) =>
    requestPurchase({ request: { google: { skus: [sku] } }, type: "in-app" }).catch(() => {});

  return <TipJarView s={s} t={t} fo={fo} tips={tips} onTip={handleTip} highlight={highlight} />;
};

// Layout preview for local development only (no native module, no Play products).
const DEV_PREVIEW_TIPS = [
  { id: "tip_small", displayPrice: "R$ 4,99" },
  { id: "tip_medium", displayPrice: "R$ 9,99" },
  { id: "tip_large", displayPrice: "R$ 19,99" },
];

const TipJarDevPreview = (props) => (
  <TipJarView
    {...props}
    tips={DEV_PREVIEW_TIPS}
    onTip={() => props.showDialog(props.s.tipThanksTitle ?? "Thank you!", props.s.tipThanksMessage ?? "Dev preview: purchases only work in a Play Store build.")}
  />
);

const TipJar = (props) => {
  if (IAP_AVAILABLE) return <TipJarAndroid {...props} />;
  return __DEV__ ? <TipJarDevPreview {...props} /> : null;
};

const styles = StyleSheet.create({
  card: { borderRadius: 12, borderWidth: 1.5, padding: 16, gap: 14, marginBottom: 20 },
  text: { fontSize: 14 },
  row: { flexDirection: "row", gap: 10 },
  tipBtn: { flex: 1, alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 14, paddingHorizontal: 4, borderRadius: 12 },
  tipLabel: { fontSize: 13, textAlign: "center" },
  tipPrice: { fontSize: 15, fontWeight: "600" },
});

export default TipJar;
