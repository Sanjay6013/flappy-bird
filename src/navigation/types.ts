/**
 * Sky Pulse — Navigation Type Definitions
 */

import type {NativeStackScreenProps} from '@react-navigation/native-stack';

export type RootStackParamList = {
  Splash: undefined;
  MainMenu: undefined;
  Game: {
    mode?: 'normal' | 'zen' | 'daily_challenge';
    challengeDate?: string; // YYYY-MM-DD for daily challenge
  };
  GameOver: {
    score: number;
    bestScore: number;
    coinsEarned: number;
    gemsEarned: number;
    isNewBest: boolean;
    deathClipAvailable: boolean;
  };
  Leaderboard: {
    defaultTab?: 'friends' | 'global';
  };
  Shop: {
    highlightItemId?: string;
  };
  Achievements: undefined;
  Settings: undefined;
  DailyChallenge: undefined;
  PlayerProfile: {
    userId?: string; // Omit for current user's own profile
  };
};

export type SplashScreenProps = NativeStackScreenProps<RootStackParamList, 'Splash'>;
export type MainMenuScreenProps = NativeStackScreenProps<RootStackParamList, 'MainMenu'>;
export type GameScreenProps = NativeStackScreenProps<RootStackParamList, 'Game'>;
export type GameOverScreenProps = NativeStackScreenProps<RootStackParamList, 'GameOver'>;
export type LeaderboardScreenProps = NativeStackScreenProps<RootStackParamList, 'Leaderboard'>;
export type ShopScreenProps = NativeStackScreenProps<RootStackParamList, 'Shop'>;
export type AchievementsScreenProps = NativeStackScreenProps<RootStackParamList, 'Achievements'>;
export type SettingsScreenProps = NativeStackScreenProps<RootStackParamList, 'Settings'>;
export type DailyChallengeScreenProps = NativeStackScreenProps<RootStackParamList, 'DailyChallenge'>;
export type PlayerProfileScreenProps = NativeStackScreenProps<RootStackParamList, 'PlayerProfile'>;
