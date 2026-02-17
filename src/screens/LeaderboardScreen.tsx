/**
 * Sky Pulse — Leaderboard Screen
 *
 * Default tab: Friends. Also shows global top 100.
 */

import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {LeaderboardScreenProps} from '@/navigation/types';
import {LeaderboardService, type LeaderboardEntry} from '@/services/LeaderboardService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {getFirebaseUserId} from '@/config/firebase';

type Tab = 'friends' | 'global';

const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({navigation, route}) => {
  const [tab, setTab] = useState<Tab>(route.params?.defaultTab ?? 'friends');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState<number | null>(null);

  const currentUserId = getFirebaseUserId();

  useEffect(() => {
    AnalyticsService.trackScreenView('Leaderboard');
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

  const renderEntry = ({item}: {item: LeaderboardEntry}) => {
    const isMe = item.userId === currentUserId;
    return (
      <View style={[styles.entry, isMe && styles.myEntry]}>
        <Text style={styles.rank}>#{item.rank}</Text>
        <View style={styles.entryInfo}>
          <Text style={[styles.entryName, isMe && styles.myName]}>{item.displayName}</Text>
        </View>
        <Text style={styles.entryScore}>{item.score.toLocaleString()}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Leaderboard</Text>
        <View style={{width: 40}} />
      </View>

      {/* Tab selector */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, tab === 'friends' && styles.tabActive]}
          onPress={() => setTab('friends')}>
          <Text style={[styles.tabText, tab === 'friends' && styles.tabTextActive]}>
            Friends
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'global' && styles.tabActive]}
          onPress={() => setTab('global')}>
          <Text style={[styles.tabText, tab === 'global' && styles.tabTextActive]}>
            Global
          </Text>
        </TouchableOpacity>
      </View>

      {myRank && tab === 'global' && (
        <View style={styles.myRankBanner}>
          <Text style={styles.myRankText}>Your rank: #{myRank}</Text>
        </View>
      )}

      {loading ? (
        <ActivityIndicator color="#FFD700" size="large" style={{marginTop: 40}} />
      ) : entries.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {tab === 'friends' ? 'No friends added yet' : 'No scores yet'}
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
  container: {flex: 1, backgroundColor: '#1a1a2e'},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {padding: 8},
  backText: {color: '#FFD700', fontSize: 24},
  title: {color: 'white', fontSize: 20, fontWeight: '800'},
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#16213E',
    borderRadius: 16,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabActive: {backgroundColor: '#FFD700'},
  tabText: {color: '#A8DADC', fontWeight: '600'},
  tabTextActive: {color: '#1a1a2e'},
  myRankBanner: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#0F3460',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  myRankText: {color: '#FFD700', fontWeight: '700', fontSize: 16},
  list: {paddingHorizontal: 16},
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16213E',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  myEntry: {borderWidth: 1.5, borderColor: '#FFD700'},
  rank: {
    color: '#A8DADC',
    fontSize: 14,
    fontWeight: '700',
    width: 40,
  },
  entryInfo: {flex: 1},
  entryName: {color: 'white', fontSize: 16, fontWeight: '600'},
  myName: {color: '#FFD700'},
  entryScore: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '800',
  },
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emptyText: {color: '#A8DADC', fontSize: 16},
});

export default LeaderboardScreen;
