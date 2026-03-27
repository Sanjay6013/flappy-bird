/**
 * Sky Pulse — Settings Screen
 *
 * Includes GDPR "Delete My Data" (Article 17) option.
 */

import React, {useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import type {SettingsScreenProps} from '@/navigation/types';
import {useSettingsStore} from '@/store/settingsSlice';
import type {DifficultyLevel} from '@/game/constants/GameConfig';
import type {ColorVisionMode} from '@/utils/accessibility';
import {StorageService} from '@/services/StorageService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {getFirebaseUserId} from '@/config/firebase';
import functions from '@react-native-firebase/functions';
import {colors} from '@/theme';

const SettingsScreen: React.FC<SettingsScreenProps> = ({navigation}) => {
  const {
    soundEnabled,
    musicEnabled,
    hapticsEnabled,
    notificationsEnabled,
    toggleSound,
    toggleMusic,
    toggleHaptics,
    setNotifications,
    highQuality,
    setHighQuality,
    difficulty,
    setDifficulty,
    colorVisionMode,
    setColorVisionMode,
  } = useSettingsStore();

  useEffect(() => {
    AnalyticsService.trackScreenView('Settings');
  }, []);

  const onDeleteData = () => {
    Alert.alert(
      'Delete My Data',
      'This will permanently delete all your progress, scores, and account data. This cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete Forever',
          style: 'destructive',
          onPress: async () => {
            const userId = getFirebaseUserId();
            if (!userId) return;
            try {
              const deleteUser = functions().httpsCallable('deleteUserData');
              await deleteUser({userId});
              await StorageService.clearAll();
              Alert.alert('Done', 'Your data has been deleted. The app will now reset.');
              navigation.navigate('Splash');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete data. Please try again.');
            }
          },
        },
      ],
    );
  };

  const onPrivacyPolicy = () => {
    Linking.openURL('https://skypulse.io/privacy');
  };

  const onTerms = () => {
    Linking.openURL('https://skypulse.io/terms');
  };

  const SettingRow = ({
    label,
    icon,
    value,
    onToggle,
  }: {
    label: string;
    icon?: string;
    value: boolean;
    onToggle: () => void;
  }) => (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        {icon && <Text style={styles.rowIcon}>{icon}</Text>}
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{false: colors.surfaceLight, true: colors.gold}}
        thumbColor={value ? colors.goldDark : colors.textSecondary}
        accessibilityLabel={`${label}, ${value ? 'on' : 'off'}`}
        accessibilityRole="switch"
        accessibilityState={{checked: value}}
      />
    </View>
  );

  const COLOR_VISION_OPTIONS: {value: ColorVisionMode; label: string; description: string}[] = [
    {value: 'normal', label: 'Normal', description: 'Default color palette'},
    {value: 'deuteranopia', label: 'Deuteranopia', description: 'Red-green color vision mode'},
    {value: 'protanopia', label: 'Protanopia', description: 'Red-green color vision mode'},
    {value: 'tritanopia', label: 'Tritanopia', description: 'Blue-yellow color vision mode'},
  ];

  return (
    <SafeAreaView style={styles.container} accessible={true} accessibilityLabel="Settings screen">
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button">
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title} accessibilityRole="header">
          Settings
        </Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionIcon}>🔊</Text>
          <Text style={styles.section}>Audio</Text>
        </View>
        <SettingRow icon="🔈" label="Sound Effects" value={soundEnabled} onToggle={toggleSound} />
        <SettingRow icon="🎵" label="Background Music" value={musicEnabled} onToggle={toggleMusic} />

        <View style={styles.sectionRow}>
          <Text style={styles.sectionIcon}>🎮</Text>
          <Text style={styles.section}>Gameplay</Text>
        </View>
        <View style={styles.difficultyRow} accessibilityLabel={`Difficulty: ${difficulty}`}>
          <Text style={styles.rowLabel}>Difficulty</Text>
          <View style={styles.pillGroup} accessibilityRole="radiogroup">
            {(['easy', 'normal', 'hard'] as DifficultyLevel[]).map(level => (
              <TouchableOpacity
                key={level}
                style={[styles.pill, difficulty === level && styles.pillSelected]}
                onPress={() => setDifficulty(level)}
                activeOpacity={0.7}
                accessibilityLabel={`${level[0].toUpperCase() + level.slice(1)} difficulty`}
                accessibilityRole="radio"
                accessibilityState={{selected: difficulty === level}}>
                <Text style={[styles.pillText, difficulty === level && styles.pillTextSelected]}>
                  {level[0].toUpperCase() + level.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <SettingRow icon="📳" label="Haptic Feedback" value={hapticsEnabled} onToggle={toggleHaptics} />
        <SettingRow
          icon="✨"
          label="High Quality Graphics"
          value={highQuality}
          onToggle={() => setHighQuality(!highQuality)}
        />
        <SettingRow
          icon="🔔"
          label="Push Notifications"
          value={notificationsEnabled}
          onToggle={() => setNotifications(!notificationsEnabled)}
        />

        <View style={styles.sectionRow}>
          <Text style={styles.sectionIcon}>♿</Text>
          <Text style={styles.section}>Accessibility</Text>
        </View>
        <View style={styles.colorVisionRow}>
          <Text style={styles.rowLabel}>Color Vision Mode</Text>
          <Text style={styles.colorVisionHint}>
            Adjusts game colors for color vision deficiencies
          </Text>
          <View style={styles.colorVisionOptions} accessibilityRole="radiogroup">
            {COLOR_VISION_OPTIONS.map(option => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.colorVisionPill,
                  colorVisionMode === option.value && styles.colorVisionPillSelected,
                ]}
                onPress={() => setColorVisionMode(option.value)}
                activeOpacity={0.7}
                accessibilityLabel={`${option.label}. ${option.description}`}
                accessibilityRole="radio"
                accessibilityState={{selected: colorVisionMode === option.value}}>
                <Text
                  style={[
                    styles.colorVisionPillText,
                    colorVisionMode === option.value && styles.colorVisionPillTextSelected,
                  ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionIcon}>👤</Text>
          <Text style={styles.section}>Account</Text>
        </View>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('PlayerProfile' as any)}
          accessibilityLabel="View Profile"
          accessibilityRole="button">
          <Text style={styles.linkText}>View Profile</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionIcon}>🔒</Text>
          <Text style={styles.section}>Privacy & Legal</Text>
        </View>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={onPrivacyPolicy}
          accessibilityLabel="Privacy Policy"
          accessibilityRole="link"
          accessibilityHint="Opens the privacy policy in your browser">
          <Text style={styles.linkText}>Privacy Policy</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={onTerms}
          accessibilityLabel="Terms of Service"
          accessibilityRole="link"
          accessibilityHint="Opens the terms of service in your browser">
          <Text style={styles.linkText}>Terms of Service</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={onDeleteData}
          accessibilityLabel="Delete My Data"
          accessibilityRole="button"
          accessibilityHint="Permanently deletes all your progress, scores, and account data under GDPR Article 17">
          <Text style={styles.deleteIcon}>⚠️</Text>
          <Text style={styles.deleteText}>Delete My Data (GDPR)</Text>
        </TouchableOpacity>

        <Text
          style={styles.version}
          accessibilityLabel={`Sky Pulse version 1.0.0 on ${
            Platform.OS === 'ios' ? 'iOS' : 'Android'
          }`}>
          Sky Pulse v1.0.0 | {Platform.OS === 'ios' ? 'iOS' : 'Android'}
        </Text>
      </ScrollView>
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
  content: {padding: 16, paddingBottom: 48},
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
    marginBottom: 10,
  },
  sectionIcon: {fontSize: 14},
  section: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowIcon: {fontSize: 18},
  rowLabel: {color: colors.textPrimary, fontSize: 16},
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  linkText: {color: colors.textSecondary, fontSize: 16},
  chevron: {color: colors.textTertiary, fontSize: 22, fontWeight: '300'},
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.accent,
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  deleteIcon: {fontSize: 16},
  deleteText: {color: colors.textPrimary, fontSize: 16, fontWeight: '700'},
  difficultyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  pillGroup: {flexDirection: 'row', gap: 8},
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  pillSelected: {backgroundColor: colors.gold, borderColor: colors.gold},
  pillText: {color: colors.textSecondary, fontSize: 13, fontWeight: '600'},
  pillTextSelected: {color: colors.goldDark},
  colorVisionRow: {
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  colorVisionHint: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  colorVisionOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorVisionPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  colorVisionPillSelected: {
    backgroundColor: colors.gold,
    borderColor: colors.gold,
  },
  colorVisionPillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  colorVisionPillTextSelected: {
    color: colors.goldDark,
  },
  version: {
    color: colors.textMuted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 32,
  },
});

export default SettingsScreen;
