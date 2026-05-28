import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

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

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Today's Attendance</Text>
      <Text style={styles.clock}>{h}:{m}:{s}</Text>
      <Text style={styles.status}>{running ? "Running" : "Not started"}</Text>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: primaryColor }]}
        onPress={() => setRunning(!running)}
      >
        <Text style={styles.buttonText}>{running ? "Punch Out" : "Punch In"}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 16,
    elevation: 2,
    alignItems: "center",
  },
  label: { fontSize: 14, fontWeight: "600", color: "#212121", marginBottom: 8 },
  clock: { fontSize: 32, fontWeight: "bold", color: "#212121", letterSpacing: 2 },
  status: { fontSize: 12, color: "#757575", marginTop: 4, marginBottom: 12 },
  button: { width: "100%", paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  buttonText: { color: "#FFFFFF", fontWeight: "bold", fontSize: 16 },
});

export default AttendanceClock;
