import React from "react";
import { Text, StyleSheet } from "react-native";

const SectionLabel = ({ label, t, fo = 0 }) => (
  <Text style={[styles.label, { color: t.textDim, fontSize: 11 + fo }]}>{label}</Text>
);

const styles = StyleSheet.create({
  label: { fontWeight: "600", letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 },
});

export default SectionLabel;
