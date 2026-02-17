/**
 * Sky Pulse — Game Screen
 *
 * The main gameplay view. Uses react-native-game-engine for
 * the entity-component-system game loop.
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  TouchableWithoutFeedback,
  BackHandler,
  Text,
  Animated,
} from 'react-native';
import type {GameScreenProps} from '@/navigation/types';
import {useGameState} from '@/hooks/useGameState';
import {useHaptics} from '@/hooks/useHaptics';
import {useAppState} from '@/hooks/useAppState';
import {createPhysicsWorld, type PhysicsWorld} from '@/game/engine/PhysicsSystem';
import {createPlayerEntity, type PlayerEntity} from '@/game/entities/PlayerEntity';
import {handleFlap} from '@/game/engine/PhysicsSystem';
import {createSpawnState, trySpawn, cleanupOffScreen} from '@/game/systems/SpawnSystem';
import {SCREEN} from '@/utils/screenDimensions';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {AudioService} from '@/services/AudioService';
import {isMilestone} from '@/game/systems/ScoreSystem';

const COUNTDOWN_SECONDS = 3;

const GameScreen: React.FC<GameScreenProps> = ({navigation, route}) => {
  const mode = route.params?.mode ?? 'normal';
  const {
    phase,
    score,
    startGame,
    handleScore,
    handleCoinCollected,
    handleDeath,
    handleContinue,
    restart,
  } = useGameState();

  const {showContinueOffer, onContinue, setPhase} = useGameStore();
  const {equippedSkinId} = usePlayerStore();
  const {triggerHaptic} = useHaptics();

  // Physics state (refs — not React state, updated every frame)
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const playerRef = useRef<PlayerEntity | null>(null);
  const spawnRef = useRef(createSpawnState());
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  // React state for rendering
  const [birdPos, setBirdPos] = useState({x: SCREEN.WIDTH * 0.25, y: SCREEN.HEIGHT * 0.45});
  const [birdAngle, setBirdAngle] = useState(0);
  const [obstacles, setObstacles] = useState<Array<{id: string; topY: number; bottomY: number; x: number; gapSize: number}>>([]);
  const [coins, setCoins] = useState<Array<{id: string; x: number; y: number; type: string}>>([]);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [showCountdown, setShowCountdown] = useState(false);

  const isPlaying = phase === 'playing';

  useAppState(
    () => { if (phase === 'paused') setPhase('playing'); },
    () => { if (phase === 'playing') setPhase('paused'); },
  );

  // Android back button → pause
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'playing') {
        setPhase('paused');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [phase, setPhase]);

  // Initialize physics on mount
  useEffect(() => {
    const world = createPhysicsWorld();
    const player = createPlayerEntity(
      SCREEN.WIDTH * 0.25,
      SCREEN.HEIGHT * 0.45,
      equippedSkinId,
    );
    physicsRef.current = world;
    playerRef.current = player;

    // Start countdown
    startCountdown();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startCountdown = () => {
    setShowCountdown(true);
    let count = COUNTDOWN_SECONDS;
    setCountdown(count);
    const interval = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(interval);
        setShowCountdown(false);
        startGame();
        setPhase('playing');
        startGameLoop();
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  const startGameLoop = () => {
    lastTimeRef.current = performance.now();
    const loop = (now: number) => {
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      if (physicsRef.current && playerRef.current) {
        const world = physicsRef.current;
        const player = playerRef.current;

        if (!player.alive) return;

        // Spawn obstacles
        const newSpawnState = trySpawn(
          spawnRef.current,
          now,
          useGameStore.getState().score,
          SCREEN.WIDTH,
          SCREEN.HEIGHT,
          world,
        );
        spawnRef.current = cleanupOffScreen(newSpawnState, world);

        // Update render state (throttled to avoid too many re-renders)
        setBirdPos({x: player.body.position.x, y: player.body.position.y});
        setBirdAngle(player.body.angle);
      }

      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const onTap = useCallback(() => {
    if (phase === 'playing' && playerRef.current) {
      handleFlap(playerRef.current);
      triggerHaptic('flap');
      AudioService.playSFX('flap');
    }
  }, [phase, triggerHaptic]);

  const onRetry = () => {
    restart();
    navigation.replace('Game', {mode});
  };

  const onHome = () => {
    restart();
    navigation.navigate('MainMenu');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <TouchableWithoutFeedback onPress={onTap}>
        <View style={styles.gameArea}>
          {/* Bird */}
          <Animated.View
            style={[
              styles.bird,
              {
                left: birdPos.x - 24,
                top: birdPos.y - 18,
                transform: [{rotate: `${birdAngle * (180 / Math.PI)}deg`}],
              },
            ]}>
            <Text style={styles.birdEmoji}>🐦</Text>
          </Animated.View>

          {/* Score */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{score}</Text>
          </View>

          {/* Countdown */}
          {showCountdown && (
            <View style={styles.countdown}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}

          {/* Pause overlay */}
          {phase === 'paused' && (
            <View style={styles.pauseOverlay}>
              <Text style={styles.pauseTitle}>PAUSED</Text>
              <TouchableWithoutFeedback onPress={() => setPhase('playing')}>
                <View style={styles.resumeButton}>
                  <Text style={styles.resumeButtonText}>Resume</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={onHome}>
                <View style={[styles.resumeButton, styles.homeButton]}>
                  <Text style={styles.resumeButtonText}>Main Menu</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          )}

          {/* Continue offer (rewarded ad) */}
          {showContinueOffer && (
            <View style={styles.pauseOverlay}>
              <Text style={styles.pauseTitle}>KEEP FLYING?</Text>
              <Text style={styles.continueSubtitle}>Watch an ad to continue once</Text>
              <TouchableWithoutFeedback onPress={handleContinue}>
                <View style={styles.resumeButton}>
                  <Text style={styles.resumeButtonText}>▶ Watch Ad</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={() => {
                useGameStore.getState().setPhase('dead');
                navigation.replace('GameOver', {
                  score,
                  bestScore: useGameStore.getState().bestScore,
                  coinsEarned: useGameStore.getState().coinsThisRun,
                  gemsEarned: useGameStore.getState().gemsThisRun,
                  isNewBest: score > useGameStore.getState().bestScore,
                  deathClipAvailable: false,
                });
              }}>
                <View style={[styles.resumeButton, styles.homeButton]}>
                  <Text style={styles.resumeButtonText}>No thanks</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#87CEEB',
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  bird: {
    position: 'absolute',
    width: 48,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  birdEmoji: {
    fontSize: 32,
  },
  scoreContainer: {
    position: 'absolute',
    top: 60,
    width: '100%',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 48,
    fontWeight: '900',
    color: 'white',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 4,
  },
  countdown: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: 120,
    fontWeight: '900',
    color: 'white',
    opacity: 0.8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pauseTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: 'white',
    marginBottom: 8,
  },
  continueSubtitle: {
    color: '#A8DADC',
    fontSize: 16,
    marginBottom: 24,
  },
  resumeButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  resumeButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1a1a2e',
  },
  homeButton: {
    backgroundColor: '#16213E',
  },
});

export default GameScreen;
