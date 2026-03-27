/**
 * Sky Pulse — Leaderboard Screen
 *
 * Default tab: Friends. Also shows global top 100.
 */

import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {LeaderboardScreenProps} from '@/navigation/types';
import {LeaderboardService, type LeaderboardEntry} from '@/services/LeaderboardService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {AuthService} from '@/services/AuthService';
import {getFirebaseUserId} from '@/config/firebase';
import {colors, shadows} from '@/theme';

type Tab = 'friends' | 'global';

const RANK_MEDALS: Record<number, string> = {1: '🥇', 2: '🥈', 3: '🥉'};

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({navigation, route}) => {
  const [tab, setTab] = useState<Tab>(route.params?.defaultTab ?? 'friends');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const promptShownRef = useRef(false);

  const currentUserId = getFirebaseUserId();

  useEffect(() => {
    AnalyticsService.trackScreenView('Leaderboard');
    // Show sign-in prompt once per session if user is anonymous
    if (!promptShownRef.current && AuthService.isAnonymous()) {
      promptShownRef.current = true;
      setShowSignInModal(true);
    }
    load();
  }, [tab]);

  const load = async () => {
    setLoading(true);
    try {
      const data =
        tab === 'global'
          ? await LeaderboardService.getGlobalLeaderboard(100)
          : await LeaderboardService.getFriendsLeaderboard([]);
      setEntries(data);

      if (tab === 'global') {
        const rank = await LeaderboardService.getMyRank();
        setMyRank(rank);
      }
    } catch (error) {
      console.error('[Leaderboard] Load failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSignInFromLeaderboard = async () => {
    setSigningIn(true);
    await AuthService.signInWithGoogle();
    setSigningIn(false);
    setShowSignInModal(false);
  };

  const renderEntry = ({item}: {item: LeaderboardEntry}) => {
    const isMe = item.userId === currentUserId;
    const medal = RANK_MEDALS[item.rank];
    return (
      <View
        style={[styles.entry, isMe && styles.myEntry]}
        accessible={true}
        accessibilityLabel={`${medal ? medal + ' ' : ''}Rank ${item.rank}: ${item.displayName}, score ${item.score.toLocaleString()}${isMe ? ', this is you' : ''}`}>
        <View style={styles.rankContainer}>
          {medal ? (
            <Text style={styles.rankMedal}>{medal}</Text>
          ) : (
            <Text style={styles.rank}>#{item.rank}</Text>
          )}
        </View>
        <View style={styles.entryInfo}>
          <Text style={[styles.entryName, isMe && styles.myName]} numberOfLines={1}>{item.displayName}</Text>
          {isMe && <Text style={styles.youLabel}>YOU</Text>}
        </View>
        <Text style={styles.entryScore}>{item.score.toLocaleString()}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Leaderboard screen">
      {/* One-time sign-in prompt for anonymous users */}
      <Modal
        visible={showSignInModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSignInModal(false)}>
        <View style={styles.modalOverlay}>
          <View
            style={styles.modalCard}
            accessible={true}
            accessibilityRole="none"
            accessibilityLabel="Join the Leaderboard dialog">
            <Text style={styles.modalTitle}>Join the Leaderboard</Text>
            <Text style={styles.modalBody}>
              Sign in to post your score, see where you rank globally, and compete with friends.
            </Text>
            <TouchableOpacity
              style={[styles.modalGoogleBtn, signingIn && {opacity: 0.6}]}
              onPress={onSignInFromLeaderboard}
              disabled={signingIn}
              activeOpacity={0.8}
              accessibilityLabel="Continue with Google"
              accessibilityRole="button">
              {signingIn ? (
                <ActivityIndicator color={colors.goldDark} />
              ) : (
                <Text style={styles.modalGoogleText}>Continue with Google</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSkipBtn}
              onPress={() => setShowSignInModal(false)}
              disabled={signingIn}
              accessibilityLabel="Maybe later"
              accessibilityRole="button">
              <Text style={styles.modalSkipText}>Maybe later</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title} accessibilityRole="header">Leaderboard</Text>
        <View style={{width: 40}} />
      </View>

      {/* Tab selector */}
      <View style={styles.tabRow} accessibilityRole="tablist">
        <TouchableOpacity
          style={[styles.tab, tab === 'friends' && styles.tabActive]}
          onPress={() => setTab('friends')}
          accessibilityLabel="Friends leaderboard"
          accessibilityRole="tab"
          accessibilityState={{selected: tab === 'friends'}}>
          <Text style={[styles.tabText, tab === 'friends' && styles.tabTextActive]}>Friends</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'global' && styles.tabActive]}
          onPress={() => setTab('global')}
          accessibilityLabel="Global leaderboard"
          accessibilityRole="tab"
          accessibilityState={{selected: tab === 'global'}}>
          <Text style={[styles.tabText, tab === 'global' && styles.tabTextActive]}>Global</Text>
        </TouchableOpacity>
      </View>

      {myRank && tab === 'global' && (
        <View style={styles.myRankBanner} accessibilityLabel={`Your global rank: number ${myRank}`}>
          <Text style={styles.myRankText}>Your rank: #{myRank}</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator color={colors.gold} size="large" style={{marginTop: 40}} accessibilityLabel="Loading leaderboard" />
      ) : entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>{tab === 'friends' ? '👥' : '🏆'}</Text>
          <Text style={styles.emptyText}>
            {tab === 'friends' ? 'No friends added yet' : 'No scores yet'}
          </Text>
          <Text style={styles.emptyHint}>
            {tab === 'friends' ? 'Invite friends to compete!' : 'Be the first to set a score!'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={item => item.userId}
          renderItem={renderEntry}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: colors.background},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {padding: 8},
  backText: {color: colors.gold, fontSize: 24},
  title: {color: colors.textPrimary, fontSize: 20, fontWeight: '800'},
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabActive: {backgroundColor: colors.gold},
  tabText: {color: colors.textSecondary, fontWeight: '600'},
  tabTextActive: {color: colors.goldDark},
  myRankBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: colors.surfaceLight,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  myRankText: {color: colors.gold, fontWeight: '700', fontSize: 16},
  list: {paddingHorizontal: 16, paddingBottom: 24},
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  myEntry: {borderWidth: 1.5, borderColor: colors.borderGold},
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rank: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '700',
  },
  rankMedal: {
    fontSize: 22,
  },
  entryInfo: {flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6},
  entryName: {color: colors.textPrimary, fontSize: 16, fontWeight: '600', flexShrink: 1},
  myName: {color: colors.gold},
  youLabel: {
    color: colors.goldDark,
    backgroundColor: colors.gold,
    fontSize: 9,
    fontWeight: '900',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
    letterSpacing: 1,
  },
  entryScore: {
    color: colors.gold,
    fontSize: 18,
    fontWeight: '800',
    minWidth: 60,
    textAlign: 'right',
  },
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32},
  emptyIcon: {fontSize: 48, marginBottom: 16},
  emptyText: {color: colors.textPrimary, fontSize: 18, fontWeight: '700', marginBottom: 6},
  emptyHint: {color: colors.textSecondary, fontSize: 14},
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 32,
    paddingBottom: 48,
    borderTopWidth: 1,
    borderColor: colors.border,
    ...shadows.modal,
  },
  modalTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalBody: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 28,
  },
  modalGoogleBtn: {
    backgroundColor: colors.gold,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 12,
    ...shadows.button,
  },
  modalGoogleText: {
    color: colors.goldDark,
    fontWeight: '800',
    fontSize: 16,
  },
  modalSkipBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSkipText: {
    color: colors.textSecondary,
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});

export default LeaderboardScreen;
