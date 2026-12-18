import React, { useCallback, useState } from "react";
import { Modal, Pressable, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { lineHeightFor } from "../utils/typography";

const DESTRUCTIVE_COLOR = "#e05050";
const BACKDROP_COLOR = "rgba(0, 0, 0, 0.6)";

const ThemedDialog = ({ dialog, onClose, t, fo }) => {
  if (!dialog) return null;

  const buttonStyle = (style) => {
    if (style === "destructive") return { backgroundColor: "transparent", borderColor: DESTRUCTIVE_COLOR };
    if (style === "cancel") return { backgroundColor: t.langBtnBg, borderColor: "transparent" };
    return { backgroundColor: t.langBtnActiveBg, borderColor: t.accentBorder };
  };

  const handlePress = (button) => {
    onClose();
    button.onPress?.();
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.card, { backgroundColor: t.surface, borderColor: t.surfaceBorder }]}>
          <Text style={[styles.title, { fontSize: 18 + fo, color: t.text }]}>{dialog.title}</Text>
          {!!dialog.message && (
            <Text style={[styles.message, { fontSize: 14 + fo, lineHeight: lineHeightFor(14 + fo, 21), color: t.textMuted }]}>{dialog.message}</Text>
          )}
          <View style={styles.actions}>
            {dialog.buttons.map((button) => (
              <TouchableOpacity
                key={button.text}
                style={[styles.button, buttonStyle(button.style)]}
                onPress={() => handlePress(button)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.buttonText,
                    { fontSize: 15 + fo, color: button.style === "destructive" ? DESTRUCTIVE_COLOR : t.text },
                  ]}
                >
                  {button.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// Returns [element, show]: render `element` once in the screen and call show(title, message, buttons).
// buttons: [{ text, style?: "cancel" | "destructive", onPress? }]
export const useThemedDialog = (t, fo = 0) => {
  const [dialog, setDialog] = useState(null);
  const close = useCallback(() => setDialog(null), []);
  const show = useCallback(
    (title, message, buttons = [{ text: "OK" }]) => setDialog({ title, message, buttons }),
    []
  );
  return [dialog ? <ThemedDialog dialog={dialog} onClose={close} t={t} fo={fo} /> : null, show];
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: BACKDROP_COLOR, alignItems: "center", justifyContent: "center", padding: 24 },
  card: { width: "100%", maxWidth: 340, borderRadius: 16, borderWidth: 1.5, padding: 22, gap: 10 },
  title: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  message: { fontSize: 14, textAlign: "center" },
  actions: { flexDirection: "row", gap: 10, marginTop: 14 },
  button: { flex: 1, paddingVertical: 13, borderRadius: 12, borderWidth: 1.5, alignItems: "center" },
  buttonText: { fontSize: 15, fontWeight: "600" },
});

export default ThemedDialog;
