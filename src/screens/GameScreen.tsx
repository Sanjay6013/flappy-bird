/**
 * Sky Pulse — Game Screen
 *
 * The main gameplay view. Connects physics, spawning, collision,
 * scoring, ghost overlay, time-of-day cycling, screen effects,
 * FTUE tutorial, and all 7 obstacle types into a single RAF loop.
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  TouchableWithoutFeedback,
  BackHandler,
  Text,
  Animated as RNAnimated,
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
  removeBodiesFromWorld,
  tickPhysicsFrame,
  registerCollisionHandler,
  type PhysicsWorld,
} from '@/game/engine/PhysicsSystem';
import {
  createPlayerEntity,
  recordGhostFrame,
  type PlayerEntity,
} from '@/game/entities/PlayerEntity';
import {
  createSpawnState,
  trySpawn,
  cleanupOffScreen,
  getCurrentGravityOverride,
} from '@/game/systems/SpawnSystem';
import {processCollisions, isOutOfBounds} from '@/game/engine/CollisionSystem';
import {isMilestone} from '@/game/systems/ScoreSystem';
import {buildRenderSnapshot, type RenderSnapshot} from '@/game/engine/RenderSystem';
import {
  getCurrentSpeed,
  getDifficultyGravity,
  getDifficultyFlapImpulse,
  getDifficultyMaxFallSpeed,
} from '@/game/systems/DifficultySystem';
import type {TimeOfDay} from '@/game/engine/GameLoop';
import {SCREEN} from '@/utils/screenDimensions';
import {useGameStore} from '@/store/gameSlice';
import {usePlayerStore} from '@/store/playerSlice';
import {useProgressStore} from '@/store/progressSlice';
import {AudioService} from '@/services/AudioService';
import {AdService} from '@/services/AdService';
import {GhostService, type GhostRun} from '@/services/GhostService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {colors} from '@/theme';
import {getSkinTheme} from '@/theme/skinThemes';

// Components
import {Bird} from '@/components/game/Bird';
import {Obstacle} from '@/components/game/Obstacle';
import {Coin} from '@/components/game/Coin';
import {Background} from '@/components/game/Background';
import {HUD} from '@/components/game/HUD';
import {ParticleSystem, type ParticleEffect} from '@/components/game/ParticleSystem';

// ── Constants ──
const COUNTDOWN_SECONDS = 3;
const TIME_OF_DAY_CYCLE_OBSTACLES = 20;
const DEATH_SLOW_MO_MS = 400;
const DEATH_SLOW_MO_SCALE = 0.3;
const SCREEN_SHAKE_MS = 300;
const SCREEN_SHAKE_PX = 8;
const LASER_PULSE_MS = 1200; // eslint-disable-line @typescript-eslint/no-unused-vars
const MOVING_GATE_RANGE = 60;
const FTUE_GAP_MULTIPLIER = 1.8; // eslint-disable-line @typescript-eslint/no-unused-vars

const TIME_CYCLE: TimeOfDay[] = ['dawn', 'day', 'dusk', 'night'];

function getInitialTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

// ── Particle event helper ──
let particleIdCounter = 0;
function createParticleEvent(type: ParticleEffect, x: number, y: number) {
  return {id: `p_${++particleIdCounter}`, type, x, y};
}

// ══════════════════════════════════════════════════════════════════
// Component
// ══════════════════════════════════════════════════════════════════
const GameScreen: React.FC<GameScreenProps> = ({navigation, route}) => {
  const mode = route.params?.mode ?? 'normal';
  const isZenMode = mode === 'zen';
  const isChallenge = mode === 'daily_challenge'; // eslint-disable-line @typescript-eslint/no-unused-vars
  const isTrial = mode === 'trial';
  const trialSkinId = route.params?.trialSkinId ?? 'default';
  const trialObstacleLimit = route.params?.trialObstacleLimit ?? 5;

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

  const {showContinueOffer, setPhase, totalGamesPlayed, coinsThisRun} = useGameStore();
  const {equippedSkinId} = usePlayerStore();
  const activeSkin = isTrial ? trialSkinId : equippedSkinId;
  const skinTheme = getSkinTheme(activeSkin);
  const {triggerHaptic} = useHaptics();

  // ── Physics refs (never trigger re-renders) ──
  const physicsRef = useRef<PhysicsWorld | null>(null);
  const playerRef = useRef<PlayerEntity | null>(null);
  const spawnRef = useRef(createSpawnState());
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const scoredIdsRef = useRef<Set<number>>(new Set());
  const isDyingRef = useRef(false);
  const obstacleCountRef = useRef(0);
  const gameStartTimeRef = useRef(0);
  const timeScaleRef = useRef(1);

  // ── Ghost run ──
  const savedGhostRef = useRef<GhostRun | null>(null);
  const currentGhostRef = useRef<GhostRun>(GhostService.createEmptyGhost());

  // ── Render state (single object = single re-render per frame) ──
  interface FrameState {
    birdX: number;
    birdY: number;
    birdAngle: number;
    birdAlive: boolean;
    snapshot: RenderSnapshot | null;
    ghostPos: {x: number; y: number; angle: number} | null;
    gravityZones: Array<{id: string; x: number; y: number; w: number; h: number; color: string}>;
  }
  const [frame, setFrame] = useState<FrameState>({
    birdX: SCREEN.WIDTH * 0.25,
    birdY: SCREEN.HEIGHT * 0.5,
    birdAngle: 0,
    birdAlive: true,
    snapshot: null,
    ghostPos: null,
    gravityZones: [],
  });
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [showCountdown, setShowCountdown] = useState(false);

  // ── Time-of-day ──
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(getInitialTimeOfDay());
  const timeOfDayIdxRef = useRef(TIME_CYCLE.indexOf(getInitialTimeOfDay()));

  // ── Particles ──
  const [particles, setParticles] = useState<
    Array<{id: string; type: ParticleEffect; x: number; y: number}>
  >([]);

  // ── Screen shake ──
  const shakeX = useRef(new RNAnimated.Value(0)).current;
  const shakeY = useRef(new RNAnimated.Value(0)).current;

  // ── FTUE ──
  const isFTUE = totalGamesPlayed < 5;
  const [tutorialStep, setTutorialStep] = useState(0);
  const hasFlappedRef = useRef(false);

  // ═══════════════════════════════════════════════════
  // App state (foreground/background)
  // ═══════════════════════════════════════════════════
  useAppState(
    () => {
      if (phase === 'paused') setPhase('playing');
    },
    () => {
      if (phase === 'playing') setPhase('paused');
    },
  );

  // Android hardware back → pause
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

  // When dead with no continue offer → navigate to GameOver (or Shop for trial)
  useEffect(() => {
    if (phase === 'dead' && !showContinueOffer) {
      // Stop any running screen shake and reset to prevent offset during transition
      shakeX.stopAnimation();
      shakeY.stopAnimation();
      shakeX.setValue(0);
      shakeY.setValue(0);

      if (isTrial) {
        navigation.replace('Shop', {});
        return;
      }
      const s = useGameStore.getState();
      navigation.replace('GameOver', {
        score: s.score,
        bestScore: s.bestScore,
        coinsEarned: s.coinsThisRun,
        gemsEarned: s.gemsThisRun,
        isNewBest: s.score > s.prevRunBestScore,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, showContinueOffer]);

  // ═══════════════════════════════════════════════════
  // Load saved ghost run on mount
  // ═══════════════════════════════════════════════════
  useEffect(() => {
    GhostService.loadGhost().then(ghost => {
      if (ghost && ghost.score > 0) savedGhostRef.current = ghost;
    });
  }, []);

  // ═══════════════════════════════════════════════════
  // Boot physics + collision once
  // ═══════════════════════════════════════════════════
  useEffect(() => {
    const world = createPhysicsWorld();
    const activeSkinId = isTrial ? trialSkinId : equippedSkinId;
    const player = createPlayerEntity(SCREEN.WIDTH * 0.25, SCREEN.HEIGHT * 0.5, activeSkinId);

    addBodiesToWorld(world, [player.body]);
    physicsRef.current = world;
    playerRef.current = player;

    registerCollisionHandler(world, pairs => {
      if (!playerRef.current || isDyingRef.current) return;
      if (isZenMode || isTrial) return; // No death in zen/trial mode

      processCollisions(
        pairs,
        playerRef.current,
        spawnRef.current.coins,
        () => {
          if (isDyingRef.current) return;
          isDyingRef.current = true;
          playerRef.current!.alive = false;
          setFrame(prev => ({...prev, birdAlive: false}));
          onDeathEffects();
          handleDeath();
        },
        coin => {
          handleCoinCollected(coin.type as 'gold' | 'gem');
          triggerHaptic('coin');
          addParticle('coin_collect', coin.body.position.x, coin.body.position.y);
        },
      );
    });

    // Show FTUE tutorial for first-time players
    if (isFTUE && totalGamesPlayed === 0) {
      setTutorialStep(1);
    }

    startCountdown();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ═══════════════════════════════════════════════════
  // Countdown
  // ═══════════════════════════════════════════════════
  const startCountdown = () => {
    setShowCountdown(true);
    let count = COUNTDOWN_SECONDS;
    setCountdown(count);
    AudioService.playSFX('countdown');

    const iv = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(iv);
        setShowCountdown(false);
        startGame();
        setPhase('playing');
        gameStartTimeRef.current = performance.now();
        startGameLoop();
      } else {
        setCountdown(count);
      }
    }, 1000);
  };

  // ═══════════════════════════════════════════════════
  // Particle helper
  // ═══════════════════════════════════════════════════
  const addParticle = (type: ParticleEffect, x: number, y: number) => {
    const evt = createParticleEvent(type, x, y);
    setParticles(prev => [...prev, evt]);
    // Auto-remove after animation
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== evt.id));
    }, 600);
  };

  // ═══════════════════════════════════════════════════
  // Screen shake
  // ═══════════════════════════════════════════════════
  const triggerScreenShake = (intensity = SCREEN_SHAKE_PX, duration = SCREEN_SHAKE_MS) => {
    const frames = 6;
    const perFrame = duration / frames;
    const shakeSeqX: RNAnimated.CompositeAnimation[] = [];
    const shakeSeqY: RNAnimated.CompositeAnimation[] = [];
    for (let i = 0; i < frames; i++) {
      const decay = 1 - i / frames;
      shakeSeqX.push(
        RNAnimated.timing(shakeX, {
          toValue: (Math.random() - 0.5) * intensity * decay * 2,
          duration: perFrame,
          useNativeDriver: true,
        }),
      );
      shakeSeqY.push(
        RNAnimated.timing(shakeY, {
          toValue: (Math.random() - 0.5) * intensity * decay * 2,
          duration: perFrame,
          useNativeDriver: true,
        }),
      );
    }
    shakeSeqX.push(RNAnimated.timing(shakeX, {toValue: 0, duration: 50, useNativeDriver: true}));
    shakeSeqY.push(RNAnimated.timing(shakeY, {toValue: 0, duration: 50, useNativeDriver: true}));
    RNAnimated.parallel([RNAnimated.sequence(shakeSeqX), RNAnimated.sequence(shakeSeqY)]).start();
  };

  // ═══════════════════════════════════════════════════
  // Death effects
  // ═══════════════════════════════════════════════════
  const onDeathEffects = () => {
    triggerHaptic('death');

    // Slow-motion
    timeScaleRef.current = DEATH_SLOW_MO_SCALE;
    setTimeout(() => {
      timeScaleRef.current = 1;
    }, DEATH_SLOW_MO_MS);

    // Death particles
    if (playerRef.current) {
      addParticle('death', playerRef.current.body.position.x, playerRef.current.body.position.y);
    }

    // Save ghost run if new best (skip in trial mode)
    if (!isTrial) {
      const currentScore = useGameStore.getState().score;
      const savedScore = savedGhostRef.current?.score ?? 0;
      if (currentScore > savedScore) {
        currentGhostRef.current.score = currentScore;
        currentGhostRef.current.skinId = equippedSkinId;
        GhostService.saveGhost(currentGhostRef.current);
      }
    }
  };

  // ═══════════════════════════════════════════════════
  // Time-of-day cycling
  // ═══════════════════════════════════════════════════
  const cycleTimeOfDay = () => {
    // 10% chance of stormy
    if (Math.random() < 0.1) {
      setTimeOfDay('stormy');
      // Revert after 30s
      setTimeout(() => {
        timeOfDayIdxRef.current = (timeOfDayIdxRef.current + 1) % TIME_CYCLE.length;
        setTimeOfDay(TIME_CYCLE[timeOfDayIdxRef.current]);
      }, 30000);
    } else {
      timeOfDayIdxRef.current = (timeOfDayIdxRef.current + 1) % TIME_CYCLE.length;
      setTimeOfDay(TIME_CYCLE[timeOfDayIdxRef.current]);
    }
  };

  // ═══════════════════════════════════════════════════
  // MAIN GAME LOOP
  // ═══════════════════════════════════════════════════
  const startGameLoop = () => {
    lastTimeRef.current = performance.now();
    const loop = (now: number) => {
      const rawDelta = Math.min(now - lastTimeRef.current, 50);
      const delta = rawDelta * timeScaleRef.current;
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

      // ── 1. Check gravity zones ──
      const gravityOverride = getCurrentGravityOverride(
        player.body.position.x,
        player.body.position.y,
        spawnRef.current.gravityZones,
      );
      const gravity =
        gravityOverride !== null
          ? getDifficultyGravity() * gravityOverride
          : getDifficultyGravity();

      // ── 2. Tick physics ──
      tickPhysicsFrame(player, world, delta, gravity, getDifficultyMaxFallSpeed());

      if (!player.alive) return;

      // ── 3. Move obstacles & coins left + type-specific behaviors ──
      const currentScore = useGameStore.getState().score;
      const speedPx = getCurrentSpeed(currentScore) * (delta / 16.67);

      for (const obs of spawnRef.current.obstacles) {
        // Move left
        Matter.Body.setPosition(obs.topBody, {
          x: obs.topBody.position.x - speedPx,
          y: obs.topBody.position.y,
        });
        Matter.Body.setPosition(obs.bottomBody, {
          x: obs.bottomBody.position.x - speedPx,
          y: obs.bottomBody.position.y,
        });

        // Moving gate: oscillate Y
        if (obs.type === 'moving_gate' && obs.moveSpeed > 0) {
          const oscY = obs.moveDirection * obs.moveSpeed * (delta / 16.67);
          Matter.Body.setPosition(obs.topBody, {
            x: obs.topBody.position.x,
            y: obs.topBody.position.y + oscY,
          });
          Matter.Body.setPosition(obs.bottomBody, {
            x: obs.bottomBody.position.x,
            y: obs.bottomBody.position.y + oscY,
          });
          // Reverse direction at range limits
          const currentGapY = (obs.topBody.position.y + obs.bottomBody.position.y) / 2;
          if (Math.abs(currentGapY - obs.gapCentreY) > MOVING_GATE_RANGE) {
            obs.moveDirection = (obs.moveDirection * -1) as 1 | -1;
          }
        }

        // Laser beam: pulse on/off
        if (obs.type === 'laser_beam') {
          const elapsed = now % (obs.laserPulseInterval * 2);
          obs.laserActive = elapsed < obs.laserPulseInterval;
        }

        // Scoring
        const obsId = obs.topBody.id;
        if (obs.topBody.position.x < player.body.position.x && !scoredIdsRef.current.has(obsId)) {
          scoredIdsRef.current.add(obsId);
          handleScore();
          obstacleCountRef.current++;

          const newScore = useGameStore.getState().score;
          if (isMilestone(newScore)) {
            AudioService.playSFX('score_milestone');
            triggerHaptic('milestone');
            addParticle('milestone', SCREEN.WIDTH * 0.5, SCREEN.HEIGHT * 0.3);
          }

          // Cycle time-of-day every N obstacles
          if (obstacleCountRef.current % TIME_OF_DAY_CYCLE_OBSTACLES === 0) {
            cycleTimeOfDay();
          }

          // FTUE: track first score
          if (!hasFlappedRef.current) {
            AnalyticsService.trackEvent('first_score', {score: newScore});
          }

          // Trial mode: end after obstacle limit
          if (isTrial && obstacleCountRef.current >= trialObstacleLimit) {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            navigation.replace('Shop', {});
            return;
          }
        }
      }

      // Move gravity zones left
      for (const zone of spawnRef.current.gravityZones) {
        Matter.Body.setPosition(zone.body, {
          x: zone.body.position.x - speedPx,
          y: zone.body.position.y,
        });
      }

      // Move coins left
      for (const coin of spawnRef.current.coins) {
        if (!coin.collected) {
          Matter.Body.setPosition(coin.body, {
            x: coin.body.position.x - speedPx,
            y: coin.body.position.y,
          });
        }
      }

      // ── 4. Out-of-bounds death ──
      if (isOutOfBounds(player, SCREEN.HEIGHT, SCREEN.WIDTH) && !isDyingRef.current) {
        isDyingRef.current = true;
        player.alive = false;
        setFrame(prev => ({...prev, birdAlive: false}));
        onDeathEffects();
        handleDeath();
        return;
      }

      // ── 5. Spawn (skip in zen mode) ──
      if (!isZenMode) {
        const next = trySpawn(
          spawnRef.current,
          now,
          currentScore,
          SCREEN.WIDTH,
          SCREEN.HEIGHT,
          world,
        );
        spawnRef.current = cleanupOffScreen(next, world);
      }

      // ── 6. Record ghost frame (skip in trial) ──
      if (!isTrial) {
        recordGhostFrame(player);
        currentGhostRef.current = GhostService.recordFrame(
          currentGhostRef.current,
          player.body.position.x,
          player.body.position.y,
          player.body.angle,
        );
      }


      // ── 8. Ghost replay position ──
      let gPos: {x: number; y: number; angle: number} | null = null;
      if (savedGhostRef.current && savedGhostRef.current.frames.length > 0) {
        gPos = GhostService.getGhostPositionAtTime(
          savedGhostRef.current,
          now - gameStartTimeRef.current,
        );
      }

      // ── 9. Push render state (single setState = single re-render) ──
      const snap = buildRenderSnapshot(player, spawnRef.current.obstacles, spawnRef.current.coins);
      setFrame(prev => ({
        ...prev,
        birdX: player.body.position.x,
        birdY: player.body.position.y,
        birdAngle: player.body.angle,
        snapshot: snap,
        ghostPos: gPos,
        gravityZones: spawnRef.current.gravityZones.map(z => ({
          id: z.id,
          x: z.body.bounds.min.x,
          y: z.body.bounds.min.y,
          w: z.body.bounds.max.x - z.body.bounds.min.x,
          h: z.body.bounds.max.y - z.body.bounds.min.y,
          color: z.color,
        })),
      }));

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
  };

  // ═══════════════════════════════════════════════════
  // Continue mechanic (rewarded ad)
  // ═══════════════════════════════════════════════════
  const handleWatchAd = () => {
    AdService.showRewarded(
      () => {
        // Reward earned — revive player
        revivePlayer();
      },
      () => {
        // Dismissed without reward — go to game over
        navigateToGameOver();
      },
    );
  };

  const revivePlayer = () => {
    if (physicsRef.current) {
      for (const obs of spawnRef.current.obstacles) {
        removeBodiesFromWorld(physicsRef.current, [obs.topBody, obs.bottomBody]);
      }
      for (const coin of spawnRef.current.coins) {
        removeBodiesFromWorld(physicsRef.current, [coin.body]);
      }
      for (const zone of spawnRef.current.gravityZones) {
        removeBodiesFromWorld(physicsRef.current, [zone.body]);
      }
    }

    spawnRef.current = createSpawnState();
    scoredIdsRef.current = new Set();

    if (playerRef.current) {
      playerRef.current.alive = true;
      setFrame(prev => ({...prev, birdAlive: true}));
      Matter.Body.setPosition(playerRef.current.body, {
        x: SCREEN.WIDTH * 0.25,
        y: SCREEN.HEIGHT * 0.5,
      });
      Matter.Body.setVelocity(playerRef.current.body, {x: 0, y: 0});
      Matter.Body.setAngle(playerRef.current.body, 0);
    }
    isDyingRef.current = false;
    timeScaleRef.current = 1;

    handleContinue();
    startGameLoop();
  };

  const navigateToGameOver = () => {
    const s = useGameStore.getState();
    useGameStore.getState().setPhase('dead');
    navigation.replace('GameOver', {
      score: s.score,
      bestScore: s.bestScore,
      coinsEarned: s.coinsThisRun,
      gemsEarned: s.gemsThisRun,
      isNewBest: s.score > s.prevRunBestScore,
    });
  };

  // ═══════════════════════════════════════════════════
  // Tap handler
  // ═══════════════════════════════════════════════════
  const onTap = useCallback(() => {
    const currentPhase = useGameStore.getState().phase;
    if (currentPhase === 'playing' && playerRef.current) {
      handleFlap(playerRef.current, getDifficultyFlapImpulse());
      triggerHaptic('flap');
      AudioService.playSFX('flap');

      // FTUE tracking
      if (!hasFlappedRef.current) {
        hasFlappedRef.current = true;
        setTutorialStep(0); // Hide tutorial on first flap
        AnalyticsService.trackEvent('first_flap', {});
      }
    }
  }, [triggerHaptic]);

  const onHome = () => {
    restart();
    navigation.navigate('MainMenu');
  };

  // ═══════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════
  return (
    <RNAnimated.View
      style={[styles.container, {transform: [{translateX: shakeX}, {translateY: shakeY}]}]}>
      <StatusBar hidden />

      {/* Background with time-of-day + skin theme */}
      <Background timeOfDay={timeOfDay} scrolling={phase === 'playing'} skinTheme={skinTheme} />

      <TouchableWithoutFeedback
        onPress={onTap}
        accessible
        accessibilityLabel="Game area, tap to flap">
        <View style={styles.gameArea}>
          {/* ── Gravity zones (visual overlay) ── */}
          {frame.gravityZones.map(zone => (
            <View
              key={zone.id}
              style={{
                position: 'absolute',
                left: zone.x,
                top: zone.y,
                width: zone.w,
                height: zone.h,
                backgroundColor: zone.color + '25',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: zone.color + '50',
              }}
            />
          ))}

          {/* ── Obstacles ── */}
          {frame.snapshot?.obstacles.map(obs => (
            <Obstacle
              key={obs.id}
              data={obs}
              pipeBody={skinTheme.pipe.body}
              pipeCap={skinTheme.pipe.cap}
            />
          ))}

          {/* ── Coins ── */}
          {frame.snapshot?.coins
            .filter(c => !c.collected)
            .map(coin => (
              <Coin
                key={coin.id}
                x={coin.x}
                y={coin.y}
                type={coin.type as 'gold' | 'gem'}
                collected={coin.collected}
              />
            ))}

          {/* ── Ghost bird overlay ── */}
          {frame.ghostPos && (
            <Bird
              x={frame.ghostPos.x}
              y={frame.ghostPos.y}
              angle={frame.ghostPos.angle}
              skinId={savedGhostRef.current?.skinId ?? 'default'}
              alive={true}
              isGhost
            />
          )}

          {/* ── Player bird ── */}
          <Bird
            x={frame.birdX}
            y={frame.birdY}
            angle={frame.birdAngle}
            skinId={isTrial ? trialSkinId : equippedSkinId}
            alive={frame.birdAlive}
          />

          {/* ── Particle effects ── */}
          <ParticleSystem effects={particles} />

          {/* ── HUD ── */}
          {phase === 'playing' && !showCountdown && (
            <HUD score={score} coinsThisRun={coinsThisRun} onPause={() => setPhase('paused')} />
          )}

          {/* ── FTUE tutorial overlay ── */}
          {tutorialStep > 0 && (
            <View style={styles.tutorialOverlay} pointerEvents="none">
              <Text style={styles.tutorialText}>
                {tutorialStep === 1 ? 'Tap to Flap!' : 'Dodge the obstacles!'}
              </Text>
              <Text style={styles.tutorialSubtext}>Collect coins for rewards</Text>
            </View>
          )}

          {/* ── Countdown ── */}
          {showCountdown && (
            <View style={styles.countdown}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}

          {/* ── Pause overlay ── */}
          {phase === 'paused' && (
            <View style={styles.overlay}>
              <Text style={styles.overlayTitle} accessibilityRole="header">
                PAUSED
              </Text>
              <TouchableWithoutFeedback
                onPress={() => setPhase('playing')}
                accessibilityLabel="Resume game">
                <View style={styles.overlayButton}>
                  <Text style={styles.overlayButtonText}>Resume</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback onPress={onHome} accessibilityLabel="Return to main menu">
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
              <TouchableWithoutFeedback
                onPress={handleWatchAd}
                accessibilityLabel="Watch ad to continue">
                <View style={styles.overlayButton}>
                  <Text style={styles.overlayButtonText}>Watch Ad</Text>
                </View>
              </TouchableWithoutFeedback>
              <TouchableWithoutFeedback
                onPress={navigateToGameOver}
                accessibilityLabel="Skip and see results">
                <View style={[styles.overlayButton, styles.secondaryButton]}>
                  <Text style={styles.overlayButtonText}>No thanks</Text>
                </View>
              </TouchableWithoutFeedback>
            </View>
          )}

          {/* ── Zen mode indicator ── */}
          {isZenMode && phase === 'playing' && (
            <View style={styles.zenBadge}>
              <Text style={styles.zenText}>ZEN MODE</Text>
            </View>
          )}

          {/* ── Trial mode indicator ── */}
          {isTrial && phase === 'playing' && (
            <View style={styles.trialBadge}>
              <Text style={styles.trialText}>SKIN TRIAL</Text>
              <Text style={styles.trialCounter}>
                {Math.min(score, trialObstacleLimit)}/{trialObstacleLimit}
              </Text>
            </View>
          )}
        </View>
      </TouchableWithoutFeedback>
    </RNAnimated.View>
  );
};

// ══════════════════════════════════════════════════════════════════
// Styles
// ══════════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.sky,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  countdown: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontSize: 120,
    fontWeight: '900',
    color: colors.textPrimary,
    opacity: 0.8,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 8,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayTitle: {
    fontSize: 40,
    fontWeight: '900',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  overlaySub: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: 24,
  },
  overlayButton: {
    backgroundColor: colors.gold,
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
    color: colors.goldDark,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
  },
  tutorialOverlay: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  tutorialText: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textPrimary,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 6,
  },
  tutorialSubtext: {
    fontSize: 16,
    color: '#B8E0FF',
    marginTop: 8,
  },
  zenBadge: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  zenText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textSecondary,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  trialBadge: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  trialText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.gold,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
    letterSpacing: 1,
  },
  trialCounter: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginTop: 4,
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
});

export default GameScreen;
