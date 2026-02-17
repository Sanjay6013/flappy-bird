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
import {StorageService} from '@/services/StorageService';
import {AnalyticsService} from '@/services/AnalyticsService';
import {getFirebaseUserId, firestore} from '@/config/firebase';
import functions from '@react-native-firebase/functions';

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
    value,
    onToggle,
  }: {
    label: string;
    value: boolean;
    onToggle: () => void;
  }) => (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{false: '#0F3460', true: '#FFD700'}}
        thumbColor={value ? '#1a1a2e' : '#A8DADC'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{width: 40}} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>Audio</Text>
        <SettingRow label="Sound Effects" value={soundEnabled} onToggle={toggleSound} />
        <SettingRow label="Background Music" value={musicEnabled} onToggle={toggleMusic} />

        <Text style={styles.section}>Gameplay</Text>
        <SettingRow label="Haptic Feedback" value={hapticsEnabled} onToggle={toggleHaptics} />
        <SettingRow label="High Quality Graphics" value={highQuality} onToggle={() => setHighQuality(!highQuality)} />
        <SettingRow
          label="Push Notifications"
          value={notificationsEnabled}
          onToggle={() => setNotifications(!notificationsEnabled)}
        />

        <Text style={styles.section}>Account</Text>
        <TouchableOpacity style={styles.linkButton} onPress={() => navigation.navigate('PlayerProfile')}>
          <Text style={styles.linkText}>View Profile</Text>
        </TouchableOpacity>

        <Text style={styles.section}>Privacy & Legal</Text>
        <TouchableOpacity style={styles.linkButton} onPress={onPrivacyPolicy}>
          <Text style={styles.linkText}>Privacy Policy</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.linkButton} onPress={onTerms}>
          <Text style={styles.linkText}>Terms of Service</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={onDeleteData}>
          <Text style={styles.deleteText}>Delete My Data (GDPR)</Text>
        </TouchableOpacity>

        <Text style={styles.version}>
          Sky Pulse v1.0.0 | {Platform.OS === 'ios' ? 'iOS' : 'Android'}
        </Text>
      </ScrollView>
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
  content: {padding: 16, paddingBottom: 48},
  section: {
    color: '#A8DADC',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 24,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#16213E',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowLabel: {color: 'white', fontSize: 16},
  linkButton: {
    backgroundColor: '#16213E',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  linkText: {color: '#A8DADC', fontSize: 16},
  deleteButton: {
    backgroundColor: '#FF6B6B20',
    borderWidth: 1,
    borderColor: '#FF6B6B',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    alignItems: 'center',
  },
  deleteText: {color: '#FF6B6B', fontSize: 16, fontWeight: '700'},
  version: {
    color: '#444',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 32,
  },
});

export default SettingsScreen;
