import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, Dimensions } from "react-native";

const { height, width } = Dimensions.get("window");

interface AnimatedOrbsProps {
  color: string;
}

const AnimatedOrbs = ({ color }: AnimatedOrbsProps) => {
  const orb1Y = useRef(new Animated.Value(0)).current;
  const orb2Y = useRef(new Animated.Value(0)).current;
  const orb1X = useRef(new Animated.Value(0)).current;
  const orb2X = useRef(new Animated.Value(0)).current;
  const orb1Scale = useRef(new Animated.Value(1)).current;
  const orb2Scale = useRef(new Animated.Value(1)).current;
  const orb1Opacity = useRef(new Animated.Value(0.5)).current;
  const orb2Opacity = useRef(new Animated.Value(0.3)).current;
  const sparkle1 = useRef(new Animated.Value(0)).current;
  const sparkle2 = useRef(new Animated.Value(0)).current;
  const sparkle3 = useRef(new Animated.Value(0)).current;
  const sparkle4 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Orb 1 vertical float
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1Y, { toValue: 90, duration: 4500, useNativeDriver: true }),
        Animated.timing(orb1Y, { toValue: -90, duration: 4500, useNativeDriver: true }),
        Animated.timing(orb1Y, { toValue: 0, duration: 4500, useNativeDriver: true }),
      ])
    ).start();

    // Orb 1 horizontal drift
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1X, { toValue: 45, duration: 5500, useNativeDriver: true }),
        Animated.timing(orb1X, { toValue: -45, duration: 5500, useNativeDriver: true }),
        Animated.timing(orb1X, { toValue: 0, duration: 5500, useNativeDriver: true }),
      ])
    ).start();

    // Orb 1 pulse scale — glitter breathe
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1Scale, { toValue: 1.15, duration: 2000, useNativeDriver: true }),
        Animated.timing(orb1Scale, { toValue: 0.88, duration: 2000, useNativeDriver: true }),
        Animated.timing(orb1Scale, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Orb 1 opacity flicker — glitter shimmer
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb1Opacity, { toValue: 0.75, duration: 1200, useNativeDriver: true }),
        Animated.timing(orb1Opacity, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        Animated.timing(orb1Opacity, { toValue: 0.6, duration: 800, useNativeDriver: true }),
        Animated.timing(orb1Opacity, { toValue: 0.45, duration: 1000, useNativeDriver: true }),
      ])
    ).start();

    // Orb 2 vertical float — opposite direction
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2Y, { toValue: -110, duration: 5500, useNativeDriver: true }),
        Animated.timing(orb2Y, { toValue: 110, duration: 5500, useNativeDriver: true }),
        Animated.timing(orb2Y, { toValue: 0, duration: 5500, useNativeDriver: true }),
      ])
    ).start();

    // Orb 2 horizontal drift — opposite
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2X, { toValue: -55, duration: 6500, useNativeDriver: true }),
        Animated.timing(orb2X, { toValue: 55, duration: 6500, useNativeDriver: true }),
        Animated.timing(orb2X, { toValue: 0, duration: 6500, useNativeDriver: true }),
      ])
    ).start();

    // Orb 2 pulse scale
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2Scale, { toValue: 0.85, duration: 2500, useNativeDriver: true }),
        Animated.timing(orb2Scale, { toValue: 1.2, duration: 2500, useNativeDriver: true }),
        Animated.timing(orb2Scale, { toValue: 1, duration: 2500, useNativeDriver: true }),
      ])
    ).start();

    // Orb 2 opacity flicker
    Animated.loop(
      Animated.sequence([
        Animated.timing(orb2Opacity, { toValue: 0.6, duration: 1500, useNativeDriver: true }),
        Animated.timing(orb2Opacity, { toValue: 0.15, duration: 1500, useNativeDriver: true }),
        Animated.timing(orb2Opacity, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(orb2Opacity, { toValue: 0.25, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // Sparkle 1
    Animated.loop(
      Animated.sequence([
        Animated.timing(sparkle1, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(sparkle1, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    // Sparkle 2 — offset timing
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkle2, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(sparkle2, { toValue: 0, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    }, 300);

    // Sparkle 3 — offset timing
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkle3, { toValue: 1, duration: 1100, useNativeDriver: true }),
          Animated.timing(sparkle3, { toValue: 0, duration: 1100, useNativeDriver: true }),
        ])
      ).start();
    }, 600);

    // Sparkle 4 — offset timing
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(sparkle4, { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.timing(sparkle4, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }, 150);
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">

      {/* Orb 1 — top right floating */}
      <Animated.View
        style={[
          styles.orb1,
          {
            backgroundColor: color + "66",
            opacity: orb1Opacity,
            transform: [
              { translateY: orb1Y },
              { translateX: orb1X },
              { scale: orb1Scale },
            ],
          },
        ]}
      />

      {/* Orb 1 inner glow ring */}
      <Animated.View
        style={[
          styles.orb1Ring,
          {
            borderColor: color + "44",
            opacity: orb1Opacity,
            transform: [
              { translateY: orb1Y },
              { translateX: orb1X },
              { scale: orb1Scale },
            ],
          },
        ]}
      />

      {/* Orb 2 — bottom left floating */}
      <Animated.View
        style={[
          styles.orb2,
          {
            backgroundColor: color + "44",
            opacity: orb2Opacity,
            transform: [
              { translateY: orb2Y },
              { translateX: orb2X },
              { scale: orb2Scale },
            ],
          },
        ]}
      />

      {/* Orb 2 inner glow ring */}
      <Animated.View
        style={[
          styles.orb2Ring,
          {
            borderColor: color + "33",
            opacity: orb2Opacity,
            transform: [
              { translateY: orb2Y },
              { translateX: orb2X },
              { scale: orb2Scale },
            ],
          },
        ]}
      />

      {/* Sparkle dots scattered on background */}
      <Animated.View style={[styles.sparkle, styles.sp1, { backgroundColor: color, opacity: sparkle1 }]} />
      <Animated.View style={[styles.sparkle, styles.sp2, { backgroundColor: color, opacity: sparkle2 }]} />
      <Animated.View style={[styles.sparkle, styles.sp3, { backgroundColor: color, opacity: sparkle3 }]} />
      <Animated.View style={[styles.sparkle, styles.sp4, { backgroundColor: color, opacity: sparkle4 }]} />
      <Animated.View style={[styles.sparkle, styles.sp5, { backgroundColor: color, opacity: sparkle1 }]} />
      <Animated.View style={[styles.sparkle, styles.sp6, { backgroundColor: color, opacity: sparkle3 }]} />
      <Animated.View style={[styles.sparkle, styles.sp7, { backgroundColor: color, opacity: sparkle2 }]} />
      <Animated.View style={[styles.sparkle, styles.sp8, { backgroundColor: color, opacity: sparkle4 }]} />

    </View>
  );
};

const styles = StyleSheet.create({
  orb1: {
    position: "absolute",
    width: 280,
    height: 280,
    borderRadius: 140,
    top: -80,
    right: -60,
  },
  orb1Ring: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    top: -100,
    right: -80,
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  orb2: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    bottom: 60,
    left: -80,
  },
  orb2Ring: {
    position: "absolute",
    width: 360,
    height: 360,
    borderRadius: 180,
    bottom: 40,
    left: -100,
    borderWidth: 1,
    backgroundColor: "transparent",
  },

  // Sparkle dots
  sparkle: {
    position: "absolute",
    borderRadius: 99,
  },
  sp1: { width: 4, height: 4, top: "15%", left: "20%" },
  sp2: { width: 3, height: 3, top: "25%", right: "15%" },
  sp3: { width: 5, height: 5, top: "40%", left: "10%" },
  sp4: { width: 3, height: 3, top: "55%", right: "25%" },
  sp5: { width: 4, height: 4, top: "70%", left: "35%" },
  sp6: { width: 3, height: 3, top: "80%", right: "10%" },
  sp7: { width: 5, height: 5, top: "10%", left: "60%" },
  sp8: { width: 3, height: 3, top: "90%", left: "15%" },
});

export default AnimatedOrbs;