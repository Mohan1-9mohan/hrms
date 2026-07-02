import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Modal } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const ACCENT = "#0343a8";

export type ThemedAlertType = "success" | "error" | "info";

interface ThemedAlertProps {
  visible: boolean;
  type?: ThemedAlertType;
  title: string;
  message?: string;
  onClose: () => void;
  confirmText?: string;
}

const TYPE_CONFIG: Record<ThemedAlertType, { icon: string; color: string }> = {
  success: { icon: "check-circle", color: "#22C55E" },
  error: { icon: "alert-circle", color: "#EF4444" },
  info: { icon: "information", color: ACCENT },
};

const ThemedAlert: React.FC<ThemedAlertProps> = ({
  visible,
  type = "info",
  title,
  message,
  onClose,
  confirmText = "OK",
}) => {
  const config = TYPE_CONFIG[type];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <LinearGradient
            colors={["rgba(3,67,168,0.08)", "rgba(3,67,168,0.02)"]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.iconWrap, { backgroundColor: `${config.color}20` }]}>
            <MaterialCommunityIcons name={config.icon as any} size={32} color={config.color} />
          </View>

          <Text style={styles.title}>{title}</Text>
          {!!message && <Text style={styles.message}>{message}</Text>}

          <TouchableOpacity style={styles.btn} onPress={onClose} activeOpacity={0.8}>
            <LinearGradient
              colors={[config.color, config.color]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnText}>{confirmText}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  container: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#0D1117",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(3,67,168,0.3)",
    padding: 24,
    alignItems: "center",
    overflow: "hidden",
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 6,
  },
  message: {
    fontSize: 13,
    color: "#9E9E9E",
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
  },
  btn: {
    width: "100%",
    borderRadius: 12,
    overflow: "hidden",
  },
  btnGradient: {
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default ThemedAlert;
