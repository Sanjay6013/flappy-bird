/**
 * Sky Pulse — Bird Component
 *
 * Renders 6 distinct bird silhouettes, one per skin variant.
 * Each variant has a unique body shape, wing style, crest, tail,
 * beak, and personality — built entirely from colored Views.
 *
 * Variants:
 *  songbird — round, classic, friendly (default)
 *  jay      — sleek, streamlined, pointed crest
 *  robin    — plump, fluffy chest, stubby wings
 *  eagle    — angular, large wingspan, hooked beak
 *  cyber    — geometric, sharp edges, visor eye
 *  dragon   — spiky, horned, armored, jagged wings
 */

import React, {useEffect, memo} from 'react';
import {View, StyleSheet} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {getSkinTheme, type BirdColors, type BirdVariant} from '@/theme/skinThemes';

interface BirdProps {
  x: number;
  y: number;
  angle: number; // radians
  skinId: string;
  alive: boolean;
  isGhost?: boolean;
  /** Override size multiplier (1 = game size 52x40) */
  scale?: number;
}

/** Shared absolute positioning */
const abs = {position: 'absolute' as const};

// ════════════════════════════════════════════════════════════════
//  VARIANT RENDERERS — each returns a unique bird silhouette
// ════════════════════════════════════════════════════════════════

/** Default — Classic round songbird */
const SongbirdShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 52 * s, height: 40 * s}}>
    {/* Tail feathers */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 10 * s, height: 12 * s,
      borderRadius: 5 * s, left: -1 * s, top: 12 * s,
      transform: [{rotate: '-10deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 11 * s, height: 14 * s,
      borderRadius: 5 * s, left: 0, top: 9 * s,
      transform: [{rotate: '5deg'}],
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 36 * s, height: 28 * s,
      borderRadius: 14 * s, left: 7.5 * s, top: 7.5 * s, opacity: 0.4,
    }]} />
    {/* Body */}
    <View style={[abs, {
      backgroundColor: c.body, width: 36 * s, height: 28 * s,
      borderRadius: 14 * s, left: 6 * s, top: 5 * s,
      borderWidth: 1 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Belly */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 22 * s, height: 15 * s,
      borderRadius: 10 * s, left: 12 * s, top: 16 * s,
    }]} />
    {/* Body gloss */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 14 * s, height: 8 * s,
      borderRadius: 6 * s, left: 12 * s, top: 7 * s, opacity: 0.55,
    }]} />

    {/* Wing */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 20 * s, height: 14 * s,
      borderRadius: 7 * s, left: 8 * s, top: 8 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 12 * s, height: 7 * s,
        borderBottomLeftRadius: 4 * s, borderBottomRightRadius: 3 * s,
        borderTopLeftRadius: 2 * s, borderTopRightRadius: 1 * s,
        backgroundColor: c.wingTip,
      }]} />
    </View>

    {/* Crest */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 7 * s, height: 10 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 5 * s,
      borderBottomLeftRadius: 2 * s, borderBottomRightRadius: 2 * s,
      right: 8 * s, top: -2 * s, transform: [{rotate: '20deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.crest, width: 5 * s, height: 7 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 4 * s,
      borderBottomLeftRadius: 1 * s, borderBottomRightRadius: 1 * s,
      right: 13 * s, top: -1 * s, transform: [{rotate: '35deg'}], opacity: 0.8,
    }]} />

    {/* Eye */}
    <View style={[abs, {
      backgroundColor: c.eye, width: 12 * s, height: 12 * s,
      borderRadius: 6 * s, right: 6 * s, top: 5 * s,
      borderWidth: 0.5 * s, borderColor: c.bodyOutline,
    }]}>
      <View style={[abs, {
        width: 6 * s, height: 6 * s, borderRadius: 3 * s,
        backgroundColor: c.pupil, right: 1.5 * s, top: 3 * s,
      }]} />
      <View style={[abs, {
        width: 3 * s, height: 3 * s, borderRadius: 1.5 * s,
        backgroundColor: '#FFF', right: 2 * s, top: 1.5 * s,
      }]} />
      <View style={[abs, {
        width: 1.5 * s, height: 1.5 * s, borderRadius: 0.75 * s,
        backgroundColor: '#FFF', left: 2 * s, bottom: 2.5 * s, opacity: 0.5,
      }]} />
    </View>

    {/* Cheek blush */}
    <View style={[abs, {
      backgroundColor: c.blush, width: 8 * s, height: 5 * s,
      borderRadius: 4 * s, right: 10 * s, top: 18 * s, opacity: 0.3,
    }]} />

    {/* Beak (upper + lower) */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 10 * s, borderTopWidth: 4 * s, borderBottomWidth: 4 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -4 * s, top: 13 * s,
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 7 * s, borderTopWidth: 3 * s, borderBottomWidth: 3 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -1 * s, top: 17 * s,
    }]} />
  </View>
));

/** Blue Jay — Sleek, streamlined, tall pointed crest, long forked tail */
const JayShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 56 * s, height: 40 * s}}>
    {/* Long forked tail — three feathers */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 8 * s, height: 18 * s,
      borderRadius: 4 * s, left: -3 * s, top: 14 * s,
      transform: [{rotate: '-20deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 7 * s, height: 16 * s,
      borderRadius: 3.5 * s, left: 0, top: 10 * s,
      transform: [{rotate: '-5deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 6 * s, height: 14 * s,
      borderRadius: 3 * s, left: 2 * s, top: 6 * s,
      transform: [{rotate: '8deg'}],
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 34 * s, height: 24 * s,
      borderRadius: 12 * s, left: 9.5 * s, top: 9 * s, opacity: 0.35,
    }]} />
    {/* Body — more elongated/aerodynamic oval */}
    <View style={[abs, {
      backgroundColor: c.body, width: 34 * s, height: 24 * s,
      borderTopLeftRadius: 10 * s, borderTopRightRadius: 14 * s,
      borderBottomLeftRadius: 12 * s, borderBottomRightRadius: 10 * s,
      left: 8 * s, top: 7 * s,
      borderWidth: 1 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Belly — slimmer */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 18 * s, height: 12 * s,
      borderRadius: 8 * s, left: 14 * s, top: 17 * s,
    }]} />
    {/* Body gloss */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 16 * s, height: 6 * s,
      borderRadius: 4 * s, left: 14 * s, top: 9 * s, opacity: 0.5,
    }]} />

    {/* Wing — longer, more swept-back */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 22 * s, height: 12 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 8 * s,
      borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 4 * s,
      left: 6 * s, top: 10 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 14 * s, height: 6 * s,
        borderBottomLeftRadius: 6 * s, borderBottomRightRadius: 2 * s,
        backgroundColor: c.wingTip,
      }]} />
    </View>

    {/* Tall pointed crest — jay's signature feature */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 6 * s, height: 14 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 5 * s,
      borderBottomLeftRadius: 1 * s, borderBottomRightRadius: 1 * s,
      right: 8 * s, top: -6 * s, transform: [{rotate: '15deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.crest, width: 4 * s, height: 10 * s,
      borderTopLeftRadius: 1 * s, borderTopRightRadius: 4 * s,
      borderBottomLeftRadius: 1 * s, borderBottomRightRadius: 1 * s,
      right: 13 * s, top: -3 * s, transform: [{rotate: '30deg'}], opacity: 0.75,
    }]} />

    {/* Black mask stripe across eye (jay signature) */}
    <View style={[abs, {
      backgroundColor: c.pupil, width: 20 * s, height: 4 * s,
      right: 2 * s, top: 10 * s, opacity: 0.5,
      borderRadius: 2 * s,
    }]} />

    {/* Eye */}
    <View style={[abs, {
      backgroundColor: c.eye, width: 11 * s, height: 11 * s,
      borderRadius: 5.5 * s, right: 8 * s, top: 6 * s,
      borderWidth: 0.5 * s, borderColor: c.bodyOutline,
    }]}>
      <View style={[abs, {
        width: 5.5 * s, height: 5.5 * s, borderRadius: 2.75 * s,
        backgroundColor: c.pupil, right: 1.5 * s, top: 3 * s,
      }]} />
      <View style={[abs, {
        width: 2.5 * s, height: 2.5 * s, borderRadius: 1.25 * s,
        backgroundColor: '#FFF', right: 2 * s, top: 1.5 * s,
      }]} />
      <View style={[abs, {
        width: 1.5 * s, height: 1.5 * s, borderRadius: 0.75 * s,
        backgroundColor: '#FFF', left: 2 * s, bottom: 2 * s, opacity: 0.5,
      }]} />
    </View>

    {/* Beak — sharp, thin */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 12 * s, borderTopWidth: 3 * s, borderBottomWidth: 3 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -4 * s, top: 13 * s,
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 8 * s, borderTopWidth: 2.5 * s, borderBottomWidth: 2.5 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: 0, top: 16 * s,
    }]} />
  </View>
));

/** Red Robin — Plump, fluffy chest puffed out, small stubby wings, round head */
const RobinShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 50 * s, height: 44 * s}}>
    {/* Short fan tail */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 12 * s, height: 10 * s,
      borderRadius: 6 * s, left: -2 * s, top: 16 * s,
      transform: [{rotate: '-15deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 10 * s, height: 12 * s,
      borderRadius: 5 * s, left: 0, top: 12 * s,
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 36 * s, height: 34 * s,
      borderRadius: 17 * s, left: 6.5 * s, top: 7.5 * s, opacity: 0.35,
    }]} />
    {/* Body — rounder, plumper */}
    <View style={[abs, {
      backgroundColor: c.body, width: 36 * s, height: 34 * s,
      borderRadius: 17 * s, left: 5 * s, top: 5 * s,
      borderWidth: 1 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Big fluffy chest — robin's signature puffed breast */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 26 * s, height: 22 * s,
      borderRadius: 13 * s, left: 10 * s, top: 16 * s,
    }]} />
    {/* Extra breast fluff highlight */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 16 * s, height: 10 * s,
      borderRadius: 7 * s, left: 14 * s, top: 18 * s, opacity: 0.3,
    }]} />
    {/* Body gloss */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 12 * s, height: 8 * s,
      borderRadius: 5 * s, left: 12 * s, top: 7 * s, opacity: 0.5,
    }]} />

    {/* Small stubby wing */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 16 * s, height: 12 * s,
      borderRadius: 6 * s, left: 6 * s, top: 10 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 10 * s, height: 5 * s,
        borderRadius: 3 * s, backgroundColor: c.wingTip,
      }]} />
    </View>

    {/* Small rounded crest tuft */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 8 * s, height: 7 * s,
      borderRadius: 4 * s, right: 8 * s, top: -1 * s,
      transform: [{rotate: '10deg'}],
    }]} />

    {/* Large round eye — cute */}
    <View style={[abs, {
      backgroundColor: c.eye, width: 13 * s, height: 13 * s,
      borderRadius: 6.5 * s, right: 5 * s, top: 5 * s,
      borderWidth: 0.5 * s, borderColor: c.bodyOutline,
    }]}>
      <View style={[abs, {
        width: 7 * s, height: 7 * s, borderRadius: 3.5 * s,
        backgroundColor: c.pupil, right: 1 * s, top: 3 * s,
      }]} />
      <View style={[abs, {
        width: 3.5 * s, height: 3.5 * s, borderRadius: 1.75 * s,
        backgroundColor: '#FFF', right: 2 * s, top: 1.5 * s,
      }]} />
      <View style={[abs, {
        width: 2 * s, height: 2 * s, borderRadius: 1 * s,
        backgroundColor: '#FFF', left: 2 * s, bottom: 2 * s, opacity: 0.5,
      }]} />
    </View>

    {/* Rosy cheek blush — bigger on robin */}
    <View style={[abs, {
      backgroundColor: c.blush, width: 10 * s, height: 7 * s,
      borderRadius: 5 * s, right: 8 * s, top: 19 * s, opacity: 0.35,
    }]} />

    {/* Small round beak */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 8 * s, borderTopWidth: 4 * s, borderBottomWidth: 4 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -3 * s, top: 14 * s,
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 6 * s, borderTopWidth: 3 * s, borderBottomWidth: 3 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -1 * s, top: 18 * s,
    }]} />
  </View>
));

/** Golden Eagle — Angular, broad wingspan, hooked beak, fierce eye */
const EagleShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 56 * s, height: 42 * s}}>
    {/* Broad angular tail */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 14 * s, height: 12 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 6 * s, borderBottomRightRadius: 2 * s,
      left: -4 * s, top: 14 * s, transform: [{rotate: '-12deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 12 * s, height: 14 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 7 * s,
      borderBottomLeftRadius: 5 * s, borderBottomRightRadius: 3 * s,
      left: -2 * s, top: 10 * s,
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 38 * s, height: 26 * s,
      borderRadius: 13 * s, left: 8.5 * s, top: 9 * s, opacity: 0.35,
    }]} />
    {/* Body — broader, more angular (wide chest tapering to tail) */}
    <View style={[abs, {
      backgroundColor: c.body, width: 38 * s, height: 26 * s,
      borderTopLeftRadius: 10 * s, borderTopRightRadius: 16 * s,
      borderBottomLeftRadius: 14 * s, borderBottomRightRadius: 10 * s,
      left: 7 * s, top: 7 * s,
      borderWidth: 1 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Belly — angular highlight */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 20 * s, height: 12 * s,
      borderTopLeftRadius: 6 * s, borderTopRightRadius: 8 * s,
      borderBottomLeftRadius: 10 * s, borderBottomRightRadius: 6 * s,
      left: 14 * s, top: 19 * s,
    }]} />
    {/* Body gloss */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 16 * s, height: 7 * s,
      borderRadius: 4 * s, left: 14 * s, top: 9 * s, opacity: 0.45,
    }]} />

    {/* Large spread wing — eagle's defining feature */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 26 * s, height: 16 * s,
      borderTopLeftRadius: 4 * s, borderTopRightRadius: 10 * s,
      borderBottomLeftRadius: 10 * s, borderBottomRightRadius: 3 * s,
      left: 4 * s, top: 8 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 16 * s, height: 8 * s,
        borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 3 * s,
        borderTopLeftRadius: 2 * s, backgroundColor: c.wingTip,
      }]} />
      {/* Feather lines */}
      <View style={[abs, {
        top: 5 * s, left: 4 * s, width: 18 * s, height: 1 * s,
        backgroundColor: c.wingTip, opacity: 0.3, borderRadius: 0.5 * s,
      }]} />
      <View style={[abs, {
        top: 8 * s, left: 6 * s, width: 14 * s, height: 1 * s,
        backgroundColor: c.wingTip, opacity: 0.2, borderRadius: 0.5 * s,
      }]} />
    </View>

    {/* Angular head crest — swept back like feathered mane */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 8 * s, height: 12 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 3 * s, borderBottomRightRadius: 1 * s,
      right: 6 * s, top: -4 * s, transform: [{rotate: '12deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.crest, width: 6 * s, height: 9 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 5 * s,
      borderBottomLeftRadius: 2 * s, borderBottomRightRadius: 1 * s,
      right: 12 * s, top: -2 * s, transform: [{rotate: '25deg'}], opacity: 0.7,
    }]} />

    {/* Fierce narrow eye */}
    <View style={[abs, {
      backgroundColor: c.eye, width: 11 * s, height: 9 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 6 * s, borderBottomRightRadius: 3 * s,
      right: 6 * s, top: 7 * s,
      borderWidth: 0.5 * s, borderColor: c.bodyOutline,
    }]}>
      {/* Fierce brow ridge (makes it look angry/determined) */}
      <View style={[abs, {
        width: 12 * s, height: 2.5 * s,
        backgroundColor: c.bodyOutline, top: -1.5 * s, left: -1 * s,
        borderRadius: 1 * s, transform: [{rotate: '-8deg'}],
      }]} />
      <View style={[abs, {
        width: 5 * s, height: 5 * s, borderRadius: 2.5 * s,
        backgroundColor: c.pupil, right: 1 * s, top: 2 * s,
      }]} />
      <View style={[abs, {
        width: 2.5 * s, height: 2.5 * s, borderRadius: 1.25 * s,
        backgroundColor: '#FFF', right: 1.5 * s, top: 1 * s,
      }]} />
    </View>

    {/* Hooked beak — longer, curved, raptor-style */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 14 * s, borderTopWidth: 4 * s, borderBottomWidth: 5 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -7 * s, top: 12 * s,
    }]} />
    {/* Hook tip (downward curve) */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 5 * s, borderTopWidth: 3 * s, borderBottomWidth: 0,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent',
      right: -8 * s, top: 16 * s, transform: [{rotate: '20deg'}],
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 10 * s, borderTopWidth: 3 * s, borderBottomWidth: 3 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -3 * s, top: 17 * s,
    }]} />
  </View>
));

/** Neon — Geometric cyberpunk bird, angular body, visor eye, circuit lines */
const CyberShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 54 * s, height: 40 * s}}>
    {/* Angular exhaust tail */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 12 * s, height: 6 * s,
      left: -4 * s, top: 16 * s,
      borderTopLeftRadius: 0, borderTopRightRadius: 3 * s,
      borderBottomLeftRadius: 2 * s, borderBottomRightRadius: 0,
      transform: [{rotate: '-5deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 10 * s, height: 8 * s,
      left: -2 * s, top: 12 * s,
      borderTopLeftRadius: 1 * s, borderTopRightRadius: 4 * s,
      borderBottomLeftRadius: 3 * s, borderBottomRightRadius: 1 * s,
    }]} />
    {/* Neon exhaust glow */}
    <View style={[abs, {
      backgroundColor: c.blush, width: 8 * s, height: 3 * s,
      borderRadius: 1.5 * s, left: -6 * s, top: 17 * s, opacity: 0.5,
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 36 * s, height: 26 * s,
      left: 7.5 * s, top: 8 * s, opacity: 0.35,
      borderTopLeftRadius: 6 * s, borderTopRightRadius: 14 * s,
      borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 10 * s,
    }]} />
    {/* Body — angular, faceted look */}
    <View style={[abs, {
      backgroundColor: c.body, width: 36 * s, height: 26 * s,
      borderTopLeftRadius: 6 * s, borderTopRightRadius: 14 * s,
      borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 10 * s,
      left: 6 * s, top: 6 * s,
      borderWidth: 1.5 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Belly panel */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 20 * s, height: 12 * s,
      borderTopLeftRadius: 4 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 6 * s, borderBottomRightRadius: 4 * s,
      left: 12 * s, top: 18 * s,
    }]} />
    {/* Circuit line accents on body */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 18 * s, height: 1 * s,
      left: 12 * s, top: 12 * s, opacity: 0.4,
    }]} />
    <View style={[abs, {
      backgroundColor: c.crest, width: 1 * s, height: 10 * s,
      left: 20 * s, top: 12 * s, opacity: 0.3,
    }]} />
    {/* Body gloss — angular */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 16 * s, height: 6 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 2 * s, borderBottomRightRadius: 3 * s,
      left: 12 * s, top: 8 * s, opacity: 0.5,
    }]} />

    {/* Angular wing — sharp, blade-like */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 22 * s, height: 12 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 2 * s,
      left: 4 * s, top: 10 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 14 * s, height: 6 * s,
        borderBottomLeftRadius: 6 * s,
        backgroundColor: c.wingTip,
      }]} />
      {/* Neon edge accent */}
      <View style={[abs, {
        bottom: 1 * s, left: 1 * s, width: 18 * s, height: 1 * s,
        backgroundColor: c.crest, opacity: 0.6,
      }]} />
    </View>

    {/* Antenna / cyber crest */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 3 * s, height: 12 * s,
      borderRadius: 1.5 * s,
      right: 10 * s, top: -6 * s, transform: [{rotate: '10deg'}],
    }]} />
    {/* Antenna tip glow */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 5 * s, height: 5 * s,
      borderRadius: 2.5 * s,
      right: 9 * s, top: -8 * s, opacity: 0.7,
    }]} />

    {/* Visor eye — horizontal slit, very cyberpunk */}
    <View style={[abs, {
      backgroundColor: c.pupil, width: 16 * s, height: 8 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 6 * s,
      borderBottomLeftRadius: 4 * s, borderBottomRightRadius: 4 * s,
      right: 4 * s, top: 7 * s,
      borderWidth: 1 * s, borderColor: c.bodyOutline,
    }]}>
      {/* Visor lens */}
      <View style={[abs, {
        backgroundColor: c.eye, width: 12 * s, height: 4 * s,
        borderRadius: 2 * s, right: 1 * s, top: 1 * s,
      }]} />
      {/* Scan line */}
      <View style={[abs, {
        backgroundColor: c.crest, width: 10 * s, height: 1 * s,
        right: 2 * s, top: 3 * s, opacity: 0.8,
      }]} />
      {/* Visor glint */}
      <View style={[abs, {
        width: 3 * s, height: 2 * s, borderRadius: 1 * s,
        backgroundColor: '#FFF', right: 3 * s, top: 1 * s, opacity: 0.7,
      }]} />
    </View>

    {/* Angular beak — sharp, short */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 10 * s, borderTopWidth: 3 * s, borderBottomWidth: 5 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -4 * s, top: 13 * s,
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 7 * s, borderTopWidth: 2 * s, borderBottomWidth: 3 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -1 * s, top: 17 * s,
    }]} />
  </View>
));

/** Dragon — Spiky horns, armored body, jagged bat wings, fierce */
const DragonShape = memo<{c: BirdColors; s: number}>(({c, s}) => (
  <View style={{width: 58 * s, height: 44 * s}}>
    {/* Spiked tail — jagged */}
    <View style={[abs, {
      backgroundColor: c.tailAccent, width: 14 * s, height: 8 * s,
      borderTopLeftRadius: 1 * s, borderTopRightRadius: 4 * s,
      borderBottomLeftRadius: 4 * s, borderBottomRightRadius: 1 * s,
      left: -6 * s, top: 18 * s, transform: [{rotate: '-15deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.tail, width: 12 * s, height: 10 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 5 * s,
      borderBottomLeftRadius: 5 * s, borderBottomRightRadius: 2 * s,
      left: -3 * s, top: 14 * s,
    }]} />
    {/* Tail spike */}
    <View style={[abs, {
      width: 0, height: 0,
      borderRightWidth: 8 * s, borderTopWidth: 3 * s, borderBottomWidth: 3 * s,
      borderRightColor: c.tailAccent, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      left: -10 * s, top: 18 * s, transform: [{rotate: '-10deg'}],
    }]} />

    {/* Body shadow */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 38 * s, height: 30 * s,
      borderRadius: 15 * s, left: 8.5 * s, top: 8.5 * s, opacity: 0.4,
    }]} />
    {/* Body — slightly angular, armored feel */}
    <View style={[abs, {
      backgroundColor: c.body, width: 38 * s, height: 30 * s,
      borderTopLeftRadius: 12 * s, borderTopRightRadius: 16 * s,
      borderBottomLeftRadius: 14 * s, borderBottomRightRadius: 12 * s,
      left: 7 * s, top: 6 * s,
      borderWidth: 1.5 * s, borderColor: c.bodyOutline,
    }]} />
    {/* Belly scales */}
    <View style={[abs, {
      backgroundColor: c.belly, width: 22 * s, height: 16 * s,
      borderTopLeftRadius: 6 * s, borderTopRightRadius: 8 * s,
      borderBottomLeftRadius: 10 * s, borderBottomRightRadius: 8 * s,
      left: 12 * s, top: 18 * s,
    }]} />
    {/* Scale lines on belly */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 16 * s, height: 1 * s,
      left: 14 * s, top: 23 * s, opacity: 0.2,
    }]} />
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 14 * s, height: 1 * s,
      left: 15 * s, top: 27 * s, opacity: 0.15,
    }]} />
    {/* Body gloss */}
    <View style={[abs, {
      backgroundColor: c.bodyGloss, width: 14 * s, height: 8 * s,
      borderRadius: 5 * s, left: 14 * s, top: 8 * s, opacity: 0.4,
    }]} />

    {/* Bat-like jagged wing */}
    <View style={[abs, {
      backgroundColor: c.wing, width: 24 * s, height: 16 * s,
      borderTopLeftRadius: 3 * s, borderTopRightRadius: 8 * s,
      borderBottomLeftRadius: 10 * s, borderBottomRightRadius: 4 * s,
      left: 4 * s, top: 8 * s,
    }]}>
      <View style={[abs, {
        bottom: 0, left: 0, width: 16 * s, height: 8 * s,
        borderBottomLeftRadius: 8 * s, borderBottomRightRadius: 2 * s,
        backgroundColor: c.wingTip,
      }]} />
      {/* Wing claw/spike at tip */}
      <View style={[abs, {
        width: 0, height: 0,
        borderRightWidth: 5 * s, borderTopWidth: 3 * s, borderBottomWidth: 0,
        borderRightColor: c.wingTip, borderTopColor: 'transparent',
        left: -3 * s, top: 4 * s, transform: [{rotate: '-30deg'}],
      }]} />
      {/* Membrane lines */}
      <View style={[abs, {
        top: 4 * s, left: 4 * s, width: 16 * s, height: 1 * s,
        backgroundColor: c.bodyOutline, opacity: 0.25, borderRadius: 0.5 * s,
      }]} />
      <View style={[abs, {
        top: 8 * s, left: 6 * s, width: 12 * s, height: 1 * s,
        backgroundColor: c.bodyOutline, opacity: 0.2, borderRadius: 0.5 * s,
      }]} />
    </View>

    {/* Horns — dragon's defining feature */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 5 * s, height: 14 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 3 * s,
      borderBottomLeftRadius: 1 * s, borderBottomRightRadius: 1 * s,
      right: 6 * s, top: -6 * s, transform: [{rotate: '10deg'}],
    }]} />
    <View style={[abs, {
      backgroundColor: c.crest, width: 4 * s, height: 11 * s,
      borderTopLeftRadius: 2 * s, borderTopRightRadius: 3 * s,
      borderBottomLeftRadius: 1 * s, borderBottomRightRadius: 1 * s,
      right: 14 * s, top: -4 * s, transform: [{rotate: '30deg'}],
      opacity: 0.85,
    }]} />
    {/* Small back spine */}
    <View style={[abs, {
      backgroundColor: c.crest, width: 3 * s, height: 6 * s,
      borderTopLeftRadius: 1 * s, borderTopRightRadius: 2 * s,
      right: 22 * s, top: 0, transform: [{rotate: '40deg'}], opacity: 0.6,
    }]} />

    {/* Fierce slit eye */}
    <View style={[abs, {
      backgroundColor: c.eye, width: 12 * s, height: 10 * s,
      borderTopLeftRadius: 4 * s, borderTopRightRadius: 7 * s,
      borderBottomLeftRadius: 5 * s, borderBottomRightRadius: 3 * s,
      right: 6 * s, top: 7 * s,
      borderWidth: 0.5 * s, borderColor: c.bodyOutline,
    }]}>
      {/* Angry brow ridge */}
      <View style={[abs, {
        width: 14 * s, height: 3 * s,
        backgroundColor: c.bodyOutline, top: -2 * s, left: -1 * s,
        borderRadius: 1 * s, transform: [{rotate: '-10deg'}],
      }]} />
      {/* Vertical slit pupil */}
      <View style={[abs, {
        width: 4 * s, height: 7 * s,
        borderRadius: 2 * s,
        backgroundColor: c.pupil, right: 2.5 * s, top: 1.5 * s,
      }]} />
      <View style={[abs, {
        width: 2.5 * s, height: 2.5 * s, borderRadius: 1.25 * s,
        backgroundColor: '#FFF', right: 3 * s, top: 1 * s, opacity: 0.8,
      }]} />
    </View>

    {/* Flame breath glow at cheek */}
    <View style={[abs, {
      backgroundColor: c.blush, width: 6 * s, height: 6 * s,
      borderRadius: 3 * s, right: 2 * s, top: 18 * s, opacity: 0.4,
    }]} />

    {/* Jagged beak — sharper, wider */}
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 14 * s, borderTopWidth: 5 * s, borderBottomWidth: 5 * s,
      borderLeftColor: c.beak, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -7 * s, top: 13 * s,
    }]} />
    <View style={[abs, {
      width: 0, height: 0,
      borderLeftWidth: 10 * s, borderTopWidth: 4 * s, borderBottomWidth: 4 * s,
      borderLeftColor: c.beakLower, borderTopColor: 'transparent', borderBottomColor: 'transparent',
      right: -3 * s, top: 18 * s,
    }]} />
    {/* Nostril/nose detail */}
    <View style={[abs, {
      backgroundColor: c.bodyOutline, width: 2 * s, height: 2 * s,
      borderRadius: 1 * s, right: 2 * s, top: 15 * s, opacity: 0.5,
    }]} />
  </View>
));

// ════════════════════════════════════════════════════════════════
//  VARIANT DIMENSIONS — each variant's canvas size for centering
// ════════════════════════════════════════════════════════════════

const VARIANT_SIZE: Record<BirdVariant, {w: number; h: number}> = {
  songbird: {w: 52, h: 40},
  jay:      {w: 56, h: 40},
  robin:    {w: 50, h: 44},
  eagle:    {w: 56, h: 42},
  cyber:    {w: 54, h: 40},
  dragon:   {w: 58, h: 44},
};

const VARIANT_COMPONENTS: Record<BirdVariant, React.ComponentType<{c: BirdColors; s: number}>> = {
  songbird: SongbirdShape,
  jay:      JayShape,
  robin:    RobinShape,
  eagle:    EagleShape,
  cyber:    CyberShape,
  dragon:   DragonShape,
};

// ════════════════════════════════════════════════════════════════
//  PUBLIC COMPONENTS
// ════════════════════════════════════════════════════════════════

/** Static mini bird for shop previews (no animation overhead) */
export const BirdStatic = memo<{skinId: string; size?: number}>(({skinId, size = 52}) => {
  const theme = getSkinTheme(skinId);
  const dim = VARIANT_SIZE[theme.variant];
  const s = size / dim.w;
  const ShapeComp = VARIANT_COMPONENTS[theme.variant];
  return (
    <View style={{width: size, height: (dim.h / dim.w) * size, alignItems: 'center', justifyContent: 'center'}}>
      <ShapeComp c={theme.bird} s={s} />
    </View>
  );
});

/** Animated in-game bird */
export const Bird = memo<BirdProps>(({x, y, angle, skinId, alive, isGhost = false, scale = 1}) => {
  const posX = useSharedValue(x);
  const posY = useSharedValue(y);
  const rot = useSharedValue(angle);
  const opacity = useSharedValue(isGhost ? 0.35 : 1);

  const theme = getSkinTheme(skinId);
  const dim = VARIANT_SIZE[theme.variant];
  const halfW = (dim.w / 2) * scale;
  const halfH = (dim.h / 2) * scale;
  const ShapeComp = VARIANT_COMPONENTS[theme.variant];

  useEffect(() => {
    posX.value = x;
    posY.value = y;
    rot.value = angle;
  }, [x, y, angle, posX, posY, rot]);

  useEffect(() => {
    if (!alive) {
      opacity.value = withTiming(0, {duration: 600});
    }
  }, [alive, opacity]);

  const animStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    left: posX.value - halfW,
    top: posY.value - halfH,
    opacity: opacity.value,
    transform: [{rotate: `${rot.value * (180 / Math.PI)}deg`}],
  }));

  return (
    <Animated.View style={[styles.bird, animStyle, {width: dim.w * scale, height: dim.h * scale}]}>
      <ShapeComp c={theme.bird} s={scale} />
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  bird: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
