import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Dimensions,
  Animated,
} from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { StatusBar } from 'expo-status-bar';

// TODO (ads): import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
// TODO (ads): run `npx expo install react-native-google-mobile-ads`, add AdMob app IDs to app.json

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const KERNEL_COLORS = [
  '#FFF9C4',
  '#FFE57F',
  '#FFD740',
  '#FFCA28',
  '#FFF3E0',
  '#FFCCBC',
  '#FFFDE7',
];

// How many kernels fill the screen before shaking clears it
const FULL_THRESHOLD = 50;
// Acceleration magnitude that counts as a shake (gravity = ~1 G)
const SHAKE_THRESHOLD = 2.5;

const BUCKET_WIDTH = 130;
const BUCKET_HEIGHT = 150;

type Kernel = {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  scale: Animated.Value;
};

export default function App() {
  const [kernels, setKernels] = useState<Kernel[]>([]);
  const [isFull, setIsFull] = useState(false);
  const [totalPopped, setTotalPopped] = useState(0);
  const lastShakeAt = useRef(0);
  const nextId = useRef(0);

  useEffect(() => {
    setIsFull(kernels.length >= FULL_THRESHOLD);
  }, [kernels.length]);

  // Shake-to-clear — only subscribe when the bucket is full
  useEffect(() => {
    if (!isFull) return;
    Accelerometer.setUpdateInterval(80);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (magnitude > SHAKE_THRESHOLD && now - lastShakeAt.current > 800) {
        lastShakeAt.current = now;
        setKernels([]);
        setIsFull(false);
      }
    });
    return () => sub.remove();
  }, [isFull]);

  const handleTap = useCallback(
    (evt: any) => {
      if (isFull) return;
      const { pageX, pageY } = evt.nativeEvent;
      const scale = new Animated.Value(0);
      const kernel: Kernel = {
        id: ++nextId.current,
        x: pageX,
        y: pageY,
        color: KERNEL_COLORS[Math.floor(Math.random() * KERNEL_COLORS.length)],
        size: 14 + Math.random() * 14,
        rotation: Math.random() * 360,
        scale,
      };
      setKernels((prev) => [...prev, kernel]);
      setTotalPopped((n) => n + 1);
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 220,
        friction: 6,
      }).start();
    },
    [isFull]
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <Pressable style={styles.gameArea} onPress={handleTap}>
        {/* Popped kernels */}
        {kernels.map((k) => (
          <Animated.View
            key={k.id}
            pointerEvents="none"
            style={[
              styles.kernel,
              {
                left: k.x - k.size / 2,
                top: k.y - k.size / 2,
                width: k.size,
                height: k.size * 1.15,
                backgroundColor: k.color,
                borderRadius: k.size * 0.45,
                transform: [{ rotate: `${k.rotation}deg` }, { scale: k.scale }],
              },
            ]}
          />
        ))}

        {/* Pop counter */}
        <View style={styles.counter} pointerEvents="none">
          <Text style={styles.counterText}>🍿 {totalPopped}</Text>
        </View>

        {/* Hint / shake prompt */}
        <View style={styles.messageArea} pointerEvents="none">
          {kernels.length === 0 && (
            <Text style={styles.hintText}>Tap anywhere to pop!</Text>
          )}
          {isFull && (
            <View style={styles.shakeBox}>
              <Text style={styles.shakeText}>📱 SHAKE TO CLEAR!</Text>
            </View>
          )}
        </View>

        {/* Hand-drawn popcorn bucket */}
        <View style={styles.bucketWrapper} pointerEvents="none">
          {/* Rim */}
          <View style={styles.bucketRim} />
          {/* Striped body */}
          <View style={styles.bucketBody}>
            <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
            <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
            <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
            <View style={[styles.stripe, { backgroundColor: '#FFFFFF' }]} />
            <View style={[styles.stripe, { backgroundColor: '#CC0000' }]} />
          </View>
          {/* Base */}
          <View style={styles.bucketBase} />
        </View>
      </Pressable>

      {/*
       * Banner ad placeholder.
       * TODO: replace this View with:
       *   <BannerAd
       *     unitId={TestIds.BANNER}        // swap for your real unit ID in production
       *     size={BannerAdSize.BANNER}
       *     requestOptions={{ requestNonPersonalizedAdsOnly: true }}
       *   />
       *
       * In-app purchase ideas (react-native-purchases / RevenueCat):
       *   - "Remove ads"        $1.99 – $2.99  one-time
       *   - Popcorn themes      $0.99 each     (caramel, rainbow, spooky, space)
       *   - Bucket skins        $0.99 each
       *   - Sound packs         $0.99 each
       *   - Daily kernel streak free, but premium streak-shield for $0.99/mo
       */}
      <View style={styles.adBanner}>
        <Text style={styles.adPlaceholder}>[ Banner Ad ]</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#120800',
  },
  gameArea: {
    flex: 1,
    overflow: 'hidden',
  },
  kernel: {
    position: 'absolute',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(180, 100, 0, 0.3)',
    elevation: 2,
    shadowColor: '#FFD700',
    shadowOpacity: 0.4,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  counter: {
    position: 'absolute',
    top: 52,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  counterText: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFD700',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
  },
  messageArea: {
    position: 'absolute',
    top: 108,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintText: {
    fontSize: 17,
    color: 'rgba(255, 215, 0, 0.55)',
    fontStyle: 'italic',
  },
  shakeBox: {
    backgroundColor: 'rgba(255, 215, 0, 0.92)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FF8C00',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  shakeText: {
    fontSize: 21,
    fontWeight: '800',
    color: '#1a0a00',
    letterSpacing: 1,
  },
  bucketWrapper: {
    position: 'absolute',
    bottom: 20,
    left: (SCREEN_WIDTH - BUCKET_WIDTH) / 2,
    alignItems: 'center',
  },
  bucketRim: {
    width: BUCKET_WIDTH + 10,
    height: 18,
    backgroundColor: '#AA0000',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#880000',
  },
  bucketBody: {
    width: BUCKET_WIDTH,
    height: BUCKET_HEIGHT,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    overflow: 'hidden',
    flexDirection: 'row',
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: '#880000',
  },
  stripe: {
    flex: 1,
    height: '100%',
  },
  bucketBase: {
    width: BUCKET_WIDTH - 24,
    height: 14,
    backgroundColor: '#880000',
    borderRadius: 5,
    marginTop: -2,
  },
  adBanner: {
    height: 52,
    backgroundColor: '#1e1000',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#3a2800',
  },
  adPlaceholder: {
    color: '#665533',
    fontSize: 12,
  },
});
