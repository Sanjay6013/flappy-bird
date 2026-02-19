/**
 * Sky Pulse — Game Screen
 *
 * The main gameplay view. Connects physics, spawning, collision
 * and scoring into a single requestAnimationFrame loop.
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
import Matter from 'matter-js';
import type {GameScreenProps} from '@/navigation/types';
import {useGameState} from '@/hooks/useGameState';
import {useHaptics} from '@/hooks/useHaptics';
import {useAppState} from '@/hooks/useAppState';
import {
  createPhysicsWorld,
  handleFlap,
  addBodiesToWorld,
  tickPhysicsFrame,
  registerCollisionHandler,
  type PhysicsWorld,
} from '@/game/engine/PhysicsSystem';
import {createPlayerEntity, type PlayerEntity} from '@/game/entities/PlayerEntity';
import {createSpawnState, trySpawn, cleanupOffScreen} from '@/game/systems/SpawnSystem';
import {processCollisions, isOutOfBounds} from '@/game/engine/CollisionSystem';
import {isMilestone} from '@/game/systems/ScoreSystem';
import {SCREEN} from '@/utils/screenDimensions';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {AudioService} from '@/services/AudioService';
import {getRemoteNumber} from '@/config/remoteConfig';

const COUNTDOWN_SECONDS = 3;
const PIPE_WIDTH = 52;

interface RenderObstacle {
  id: string;
  x: number;
  topHeight: number; // height of top pipe from y=0
  bottomY: number;   // y where bottom pipe starts
}

interface RenderCoin {
  id: string;
  x: number;
  y: number;
  type: string;
}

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

  const {showContinueOffer, setPhase} = useGameStore();
  const {equippedSkinId} = usePlayerStore();
  const {triggerHaptic} = useHaptics();

  // Physics refs — never cause re-renders, updated every frame
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const playerRef = useRef<PlayerEntity | null>(null);
  const spawnRef = useRef(createSpawnState());
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const scoredIdsRef = useRef<Set<number>>(new Set());
  const isDyingRef = useRef(false);

  // Render state — drives JSX
  const [birdPos, setBirdPos] = useState({x: SCREEN.WIDTH * 0.25, y: SCREEN.HEIGHT * 0.45});
  const [birdAngle, setBirdAngle] = useState(0);
  const [renderObstacles, setRenderObstacles] = useState<RenderObstacle[]>([]);
  const [renderCoins, setRenderCoins] = useState<RenderCoin[]>([]);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [showCountdown, setShowCountdown] = useState(false);

  // App state (background/foreground)
  useAppState(
    () => { if (phase === 'paused') setPhase('playing'); },
    () => { if (phase === 'playing') setPhase('paused'); },
  );

  // Android back → pause
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'playing') { setPhase('paused'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [phase, setPhase]);

  // When dead with no continue offer, navigate to GameOver automatically
  useEffect(() => {
    if (phase === 'dead' && !showContinueOffer) {
      const s = useGameStore.getState();
      navigation.replace('GameOver', {
        score: s.score,
        bestScore: s.bestScore,
        coinsEarned: s.coinsThisRun,
        gemsEarned: s.gemsThisRun,
        isNewBest: s.score > s.bestScore,
        deathClipAvailable: false,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, showContinueOffer]);

  // Boot physics + collision once on mount
  useEffect(() => {
    const world = createPhysicsWorld();
    const player = createPlayerEntity(
      SCREEN.WIDTH * 0.25,
      SCREEN.HEIGHT * 0.45,
      equippedSkinId,
    );

    // Player body must be in the world for collisions to fire
    addBodiesToWorld(world, [player.body]);

    physicsRef.current = world;
    playerRef.current = player;

    // Wire up matter-js collision events
    registerCollisionHandler(world, pairs => {
      if (!playerRef.current || isDyingRef.current) return;
      processCollisions(
        pairs,
        playerRef.current,
        spawnRef.current.coins,
        () => {
          if (isDyingRef.current) return;
          isDyingRef.current = true;
          playerRef.current!.alive = false;
          handleDeath();
        },
        coin => {
          handleCoinCollected(coin.type as 'gold' | 'gem');
        },
      );
    });

    startCountdown();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCountdown = () => {
    setShowCountdown(true);
    let count = COUNTDOWN_SECONDS;
    setCountdown(count);
    const iv = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(iv);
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
    const baseSpeed = getRemoteNumber('obstacle_speed_base', 3.5);

    const loop = (now: number) => {
      const delta = Math.min(now - lastTimeRef.current, 50); // cap at 50 ms
      lastTimeRef.current = now;

      const currentPhase = useGameStore.getState().phase;

      // Pause: skip physics but keep RAF alive
      if (currentPhase === 'paused') {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }

      const world = physicsRef.current;
      const player = playerRef.current;

      if (!world || !player || !player.alive) return;

      // ── 1. Tick physics (gravity + velocity cap + matter-js step) ──
      tickPhysicsFrame(player, world, delta);

      // ── 2. Move obstacles & coins left ──
      const speedPx = baseSpeed * (delta / 16.67);

      for (const obs of spawnRef.current.obstacles) {
        Matter.Body.setPosition(obs.topBody, {
          x: obs.topBody.position.x - speedPx,
          y: obs.topBody.position.y,
        });
        Matter.Body.setPosition(obs.bottomBody, {
          x: obs.bottomBody.position.x - speedPx,
          y: obs.bottomBody.position.y,
        });

        // Score: bird just passed this obstacle
        const obsId = obs.topBody.id;
        if (
          obs.topBody.position.x < player.body.position.x &&
          !scoredIdsRef.current.has(obsId)
        ) {
          scoredIdsRef.current.add(obsId);
          handleScore();
          const newScore = useGameStore.getState().score;
          if (isMilestone(newScore)) {
            AudioService.playSFX('score_milestone');
          }
        }
      }

      for (const coin of spawnRef.current.coins) {
        if (!coin.collected) {
          Matter.Body.setPosition(coin.body, {
            x: coin.body.position.x - speedPx,
            y: coin.body.position.y,
          });
        }
      }

      // ── 3. Out-of-bounds death (fell off screen top or bottom) ──
      if (isOutOfBounds(player, SCREEN.HEIGHT, SCREEN.WIDTH) && !isDyingRef.current) {
        isDyingRef.current = true;
        player.alive = false;
        handleDeath();
        return;
      }

      // ── 4. Spawn new obstacles & clean up off-screen ones ──
      const next = trySpawn(
        spawnRef.current,
        now,
        useGameStore.getState().score,
        SCREEN.WIDTH,
        SCREEN.HEIGHT,
        world,
      );
      spawnRef.current = cleanupOffScreen(next, world);

      // ── 5. Push render state to React ──
      setBirdPos({x: player.body.position.x, y: player.body.position.y});
      setBirdAngle(player.body.angle);

      setRenderObstacles(
        spawnRef.current.obstacles.map(obs => ({
          id: String(obs.topBody.id),
          x: obs.topBody.position.x,
          topHeight: obs.topBody.bounds.max.y,
          bottomY: obs.bottomBody.bounds.min.y,
        })),
      );

      setRenderCoins(
        spawnRef.current.coins
          .filter(c => !c.collected)
          .map(c => ({
            id: c.id,
            x: c.body.position.x,
            y: c.body.position.y,
            type: c.type,
          })),
      );

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  const onTap = useCallback(() => {
    if (useGameStore.getState().phase === 'playing' && playerRef.current) {
      handleFlap(playerRef.current);
      triggerHaptic('flap');
      AudioService.playSFX('flap');
    }
  }, [triggerHaptic]);

  const onHome = () => {
    restart();
    navigation.navigate('MainMenu');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <TouchableWithoutFeedback onPress={onTap}>
        <View style={styles.gameArea}>

          {/* ── Obstacles ── */}
          {renderObstacles.map(obs => (
            <React.Fragment key={obs.id}>
              {/* Top pipe */}
              <View style={[styles.pipe, {
                left: obs.x - PIPE_WIDTH / 2,
                top: 0,
                width: PIPE_WIDTH,
                height: obs.topHeight,
              }]} />
              {/* Bottom pipe */}
              <View style={[styles.pipe, {
                left: obs.x - PIPE_WIDTH / 2,
                top: obs.bottomY,
                width: PIPE_WIDTH,
                bottom: 0,
              }]} />
            </React.Fragment>
          ))}

          {/* ── Coins ── */}
          {renderCoins.map(coin => (
            <View
              key={coin.id}
              style={[
                styles.coin,
                {
                  left: coin.x - 10,
                  top: coin.y - 10,
                  backgroundColor: coin.type === 'gem' ? '#A855F7' : '#FFD700',
                },
              ]}
            />
          ))}

          {/* ── Bird ── */}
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

          {/* ── Score ── */}
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{score}</Text>
          </View>

          {/* ── Countdown ── */}
          {showCountdown && (
            <View style={styles.countdown}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}

          {/* ── Pause overlay ── */}
          {phase === 'paused' && (
            <View style={styles.overlay}>
              <Text style={styles.overlayTitle}>PAUSED</Text>
              <TouchableWithoutFeedback onPress={() => setPhase('playing')}>
                <View style={styles.overlayButton}>
                  <Text style={styles.overlayButtonText}>Resume</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={onHome}>
                <View style={[styles.overlayButton, styles.secondaryButton]}>
                  <Text style={styles.overlayButtonText}>Main Menu</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          )}

          {/* ── Continue offer (rewarded ad) ── */}
          {showContinueOffer && (
            <View style={styles.overlay}>
              <Text style={styles.overlayTitle}>KEEP FLYING?</Text>
              <Text style={styles.overlaySub}>Watch an ad to continue once</Text>
              <TouchableWithoutFeedback onPress={handleContinue}>
                <View style={styles.overlayButton}>
                  <Text style={styles.overlayButtonText}>▶ Watch Ad</Text>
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
                <View style={[styles.overlayButton, styles.secondaryButton]}>
                  <Text style={styles.overlayButtonText}>No thanks</Text>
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
  pipe: {
    position: 'absolute',
    backgroundColor: '#2ECC40',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#1a8a2a',
  },
  coin: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: 'white',
    marginBottom: 8,
  },
  overlaySub: {
    color: '#A8DADC',
    fontSize: 16,
    marginBottom: 24,
  },
  overlayButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 48,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  overlayButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1a1a2e',
  },
  secondaryButton: {
    backgroundColor: '#16213E',
  },
});

export default GameScreen;
