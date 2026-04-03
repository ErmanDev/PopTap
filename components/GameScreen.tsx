import * as Haptics from "expo-haptics";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ThemePalette } from "../constants/theme";
import { useBgmControl } from "../context/BackgroundMusicContext";
import { useGameSfx } from "../context/GameSfxContext";
import { useTheme } from "../context/ThemeContext";
import {
  getLevelTiming,
  levelFromScore,
  MAX_LEVEL,
} from "../utils/levelConfig";

const EDGE = 12;
/** Extra top inset inside the playfield so targets don't spawn under the in-field HUD. */
const FIELD_TOP_INSET = 100;
const INITIAL_LIVES = 3;

type Target = {
  id: string;
  x: number;
  y: number;
  size: number;
};

type Props = {
  onGameOver: (finalScore: number) => void;
};

function createGameStyles(t: ThemePalette) {
  return StyleSheet.create({
    outer: {
      flex: 1,
      width: "100%",
    },
    fieldHud: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      paddingTop: 14,
      paddingHorizontal: 16,
      paddingBottom: 8,
      pointerEvents: "box-none",
    },
    fieldHudLeft: {
      flexShrink: 1,
    },
    fieldLevelText: {
      fontSize: 16,
      fontWeight: "800",
      color: t.accent,
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
    fieldScoreText: {
      fontSize: 44,
      fontWeight: "900",
      color: t.text,
      lineHeight: 48,
      marginTop: 4,
      fontVariant: ["tabular-nums"],
    },
    fieldLivesText: {
      fontSize: 28,
      letterSpacing: 4,
      paddingTop: 26,
    },
    fieldWrap: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    field: {
      width: "100%",
      flex: 1,
      maxHeight: 520,
      backgroundColor: t.playfieldBg,
      borderRadius: 20,
      borderWidth: 2,
      borderColor: t.playfieldBorder,
      overflow: "hidden",
      position: "relative",
    },
    targetHit: {
      position: "absolute",
      justifyContent: "center",
      alignItems: "center",
    },
    targetVisual: {
      backgroundColor: t.accent,
      shadowColor: t.accentGlow,
      shadowOpacity: 0.45,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 0 },
      elevation: 6,
    },
    overlayRoot: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: t.overlayScrim,
      justifyContent: "center",
      alignItems: "center",
      zIndex: 50,
    },
    overlayCard: {
      alignItems: "center",
      paddingHorizontal: 32,
    },
    overlayLevel: {
      fontSize: 36,
      fontWeight: "900",
      color: t.text,
      letterSpacing: 1,
    },
    overlayCount: {
      marginTop: 28,
      fontSize: 96,
      fontWeight: "900",
      color: t.accent,
    },
  });
}

export function GameScreen({ onGameOver }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createGameStyles(theme), [theme]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [level, setLevel] = useState(1);
  const [target, setTarget] = useState<Target | null>(null);
  const [isLevelStarting, setIsLevelStarting] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);

  const { playTap } = useGameSfx();
  const bgm = useBgmControl();

  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const fieldWRef = useRef(0);
  const fieldHRef = useRef(0);
  const activeTargetIdRef = useRef<string | null>(null);
  const handlingRef = useRef(false);
  const endedRef = useRef(false);
  const isLevelStartingRef = useRef(false);
  const lifetimeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spawnRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onGameOverRef = useRef(onGameOver);
  const introStartedRef = useRef(false);
  const introTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.65)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;

  const scheduleSpawnLatest = useRef<(delayMs: number) => void>(() => {});

  onGameOverRef.current = onGameOver;

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  const clearIntroTimeouts = useCallback(() => {
    introTimeoutsRef.current.forEach(clearTimeout);
    introTimeoutsRef.current = [];
  }, []);

  const scheduleIntroTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      introTimeoutsRef.current = introTimeoutsRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    introTimeoutsRef.current.push(id);
  }, []);

  const clearLifetime = useCallback(() => {
    if (lifetimeRef.current) {
      clearTimeout(lifetimeRef.current);
      lifetimeRef.current = null;
    }
  }, []);

  const clearSpawn = useCallback(() => {
    if (spawnRef.current) {
      clearTimeout(spawnRef.current);
      spawnRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearLifetime();
    clearSpawn();
  }, [clearLifetime, clearSpawn]);

  const fadeOverlay = useCallback(
    (to: number, onDone?: () => void) => {
      Animated.timing(overlayOpacity, {
        toValue: to,
        duration: to === 0 ? 240 : 220,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && onDone) onDone();
      });
    },
    [overlayOpacity],
  );

  const runEnterAnimation = useCallback(() => {
    opacity.setValue(0);
    scale.setValue(0.65);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  const animatePopThen = useCallback(
    (done: () => void) => {
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, {
            toValue: 1.25,
            duration: 70,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0,
            duration: 120,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) done();
      });
    },
    [opacity, scale],
  );

  const animateMissThen = useCallback(
    (done: () => void) => {
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0.75,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) done();
      });
    },
    [opacity, scale],
  );

  const scheduleSpawn = useCallback(
    (delayMs: number) => {
      clearSpawn();
      if (endedRef.current || isLevelStartingRef.current) return;

      spawnRef.current = setTimeout(() => {
        spawnRef.current = null;
        if (endedRef.current || isLevelStartingRef.current) return;

        const w = fieldWRef.current;
        const h = fieldHRef.current;
        if (w < 80 || h < 80) return;

        const { diameter, visibleMs } = getLevelTiming(levelRef.current);
        const maxX = Math.max(EDGE, w - diameter - EDGE);
        const minY = Math.max(EDGE, FIELD_TOP_INSET);
        const maxY = Math.max(minY, h - diameter - EDGE);
        const x = EDGE + Math.random() * (maxX - EDGE);
        const y = minY + Math.random() * (maxY - minY);
        const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

        handlingRef.current = false;
        activeTargetIdRef.current = id;
        setTarget({ id, x, y, size: diameter });
        runEnterAnimation();

        clearLifetime();
        lifetimeRef.current = setTimeout(() => {
          lifetimeRef.current = null;
          if (endedRef.current || isLevelStartingRef.current) return;
          if (activeTargetIdRef.current !== id) return;

          activeTargetIdRef.current = null;
          handlingRef.current = true;

          animateMissThen(() => {
            setTarget(null);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
              () => {},
            );

            setLives((prev) => {
              const next = prev - 1;
              if (next <= 0) {
                if (!endedRef.current) {
                  endedRef.current = true;
                  clearAllTimers();
                  clearIntroTimeouts();
                  // Game-over SFX plays from GameOverScreen — avoids unload when this screen unmounts.
                  // Defer parent setState — must not run inside setLives updater (React 19 / concurrent).
                  const finalScore = scoreRef.current;
                  queueMicrotask(() => {
                    onGameOverRef.current(finalScore);
                  });
                }
              } else {
                const wait = getLevelTiming(levelRef.current).spawnDelayMs;
                setTimeout(() => {
                  if (!endedRef.current && !isLevelStartingRef.current) {
                    scheduleSpawnLatest.current(wait);
                  }
                }, 0);
              }
              return next;
            });
            handlingRef.current = false;
          });
        }, visibleMs);
      }, delayMs);
    },
    [
      animateMissThen,
      clearAllTimers,
      clearIntroTimeouts,
      clearLifetime,
      clearSpawn,
      runEnterAnimation,
    ],
  );

  scheduleSpawnLatest.current = scheduleSpawn;

  /** Level 1 only: title, then 3 → 2 → 1, then play. */
  const runGameStartIntro = useCallback(() => {
    clearIntroTimeouts();
    clearAllTimers();
    setTarget(null);
    activeTargetIdRef.current = null;
    levelRef.current = 1;
    setLevel(1);
    setCountdownValue(null);
    setIsLevelStarting(true);
    isLevelStartingRef.current = true;
    overlayOpacity.setValue(0);
    fadeOverlay(1);

    scheduleIntroTimeout(() => {
      setCountdownValue(3);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }, 650);

    scheduleIntroTimeout(() => {
      setCountdownValue(2);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }, 1650);

    scheduleIntroTimeout(() => {
      setCountdownValue(1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }, 2650);

    scheduleIntroTimeout(() => {
      setCountdownValue(null);
      fadeOverlay(0, () => {
        setIsLevelStarting(false);
        isLevelStartingRef.current = false;
        scheduleSpawnLatest.current(200);
      });
    }, 3650);
  }, [clearAllTimers, clearIntroTimeouts, fadeOverlay, overlayOpacity, scheduleIntroTimeout]);

  /** Levels 2–10: banner ~1s, no countdown. */
  const runLevelUpIntro = useCallback(() => {
      clearIntroTimeouts();
      clearAllTimers();
      setTarget(null);
      activeTargetIdRef.current = null;
      setCountdownValue(null);
      setIsLevelStarting(true);
      isLevelStartingRef.current = true;
      overlayOpacity.setValue(0);
      fadeOverlay(1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

      scheduleIntroTimeout(() => {
        fadeOverlay(0, () => {
          setIsLevelStarting(false);
          isLevelStartingRef.current = false;
          scheduleSpawnLatest.current(200);
        });
      }, 1000);
  }, [clearAllTimers, clearIntroTimeouts, fadeOverlay, overlayOpacity, scheduleIntroTimeout]);

  useEffect(() => {
    endedRef.current = false;
    return () => {
      endedRef.current = true;
      clearAllTimers();
      clearIntroTimeouts();
    };
  }, [clearAllTimers, clearIntroTimeouts]);

  const onLayoutField = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    fieldWRef.current = width;
    fieldHRef.current = height;
    if (width >= 80 && height >= 80 && !introStartedRef.current) {
      introStartedRef.current = true;
      runGameStartIntro();
    }
  };

  const onHit = () => {
    if (
      endedRef.current ||
      isLevelStartingRef.current ||
      !target ||
      handlingRef.current
    )
      return;
    if (activeTargetIdRef.current !== target.id) return;

    handlingRef.current = true;
    clearLifetime();
    activeTargetIdRef.current = null;

    bgm?.resumeAfterUserGesture();
    void playTap();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    const nextScore = scoreRef.current + 1;
    const levelBeforeHit = levelRef.current;
    scoreRef.current = nextScore;
    setScore(nextScore);
    const newLevel = levelFromScore(nextScore);
    const timings = getLevelTiming(levelBeforeHit);

    animatePopThen(() => {
      setTarget(null);
      handlingRef.current = false;
      if (endedRef.current) return;

      if (newLevel > levelBeforeHit && newLevel <= MAX_LEVEL) {
        levelRef.current = newLevel;
        setLevel(newLevel);
        runLevelUpIntro();
        return;
      }

      if (!isLevelStartingRef.current) {
        scheduleSpawn(timings.spawnDelayMs);
      }
    });
  };

  const hearts = "❤️".repeat(Math.max(0, lives));

  return (
    <View style={styles.outer}>
      <View style={styles.fieldWrap}>
        <View style={styles.field} onLayout={onLayoutField}>
          <View style={styles.fieldHud} pointerEvents="box-none">
            <View
              style={styles.fieldHudLeft}
              accessibilityLabel={`Level ${level}, score ${score}`}
            >
              <Text style={styles.fieldLevelText}>Level {level}</Text>
              <Text style={styles.fieldScoreText}>{score}</Text>
            </View>
            <Text
              style={styles.fieldLivesText}
              accessibilityLabel={`${lives} lives remaining`}
            >
              {hearts}
            </Text>
          </View>
          {target ? (
            <Pressable
              onPress={onHit}
              style={[
                styles.targetHit,
                {
                  left: target.x,
                  top: target.y,
                  width: target.size,
                  height: target.size,
                  borderRadius: target.size / 2,
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.targetVisual,
                  {
                    width: target.size,
                    height: target.size,
                    borderRadius: target.size / 2,
                    opacity,
                    transform: [{ scale }],
                  },
                ]}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      {isLevelStarting ? (
        <Animated.View
          pointerEvents="auto"
          style={[styles.overlayRoot, { opacity: overlayOpacity }]}
        >
          <View style={styles.overlayCard}>
            <Text style={styles.overlayLevel}>Level {level}</Text>
            {countdownValue != null && countdownValue > 0 ? (
              <Text style={styles.overlayCount}>{countdownValue}</Text>
            ) : null}
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}
