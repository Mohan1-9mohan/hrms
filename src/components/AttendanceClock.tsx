import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Props {
  primaryColor: string;
}

const AttendanceClock: React.FC<Props> = ({ primaryColor }) => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let interval: any;
    if (running) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [running]);

  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");

  const buttonColors = primaryColor === "#0343a8"
    ? ["#0343a8", "#012052"]
    : ["#910412", "#500208"];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Today's Attendance</Text>
      <Text style={[styles.clock, { textShadowColor: primaryColor }]}>{h}:{m}:{s}</Text>
      <Text style={styles.status}>{running ? "Running" : "Not started"}</Text>
      <TouchableOpacity
        style={[styles.buttonWrapper, { shadowColor: primaryColor }]}
        onPress={() => setRunning(!running)}
      >
        <LinearGradient
          colors={buttonColors}
          style={styles.gradientButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          {/* Glass overlay */}
          <View style={styles.glassOverlay} />
          <Text style={styles.buttonText}>{running ? "Punch Out" : "Punch In"}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    padding: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 4,
    alignItems: "center",
    marginBottom: 16,
  },
  label: { fontSize: 15, fontWeight: "600", color: "#FFFFFF", marginBottom: 8 },
  clock: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#FFFFFF",
    letterSpacing: 2,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  status: { fontSize: 12, color: "#A0A0A0", marginTop: 4, marginBottom: 14 },
  buttonWrapper: {
    width: "100%",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
    overflow: "hidden",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  gradientButton: {
    width: "100%",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  buttonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
});

export default AttendanceClock;