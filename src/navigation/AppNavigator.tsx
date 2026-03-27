/**
 * Sky Pulse — App Navigator
 *
 * Root navigation stack. All screens except GameScreen use
 * native-stack for performance.
 */

import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import type {RootStackParamList} from './types';
import SplashScreen from '@/screens/SplashScreen';
import SignInScreen from '@/screens/SignInScreen';
import MainMenuScreen from '@/screens/MainMenuScreen';
import GameScreen from '@/screens/GameScreen';
import GameOverScreen from '@/screens/GameOverScreen';
import LeaderboardScreen from '@/screens/LeaderboardScreen';
import ShopScreen from '@/screens/ShopScreen';
import AchievementsScreen from '@/screens/AchievementsScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import DailyChallengeScreen from '@/screens/DailyChallengeScreen';
import PlayerProfileScreen from '@/screens/PlayerProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const linking = {
  prefixes: ['skypulse://', 'https://skypulse.page.link'],
  config: {
    screens: {
      Game: {
        path: 'challenge',
        parse: {
          score: (score: string) => parseInt(score, 10),
        },
      },
      DailyChallenge: 'daily',
      PlayerProfile: 'profile',
      Shop: 'shop',
      Leaderboard: 'leaderboard',
    },
  },
};

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false,
        }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen
          name="SignIn"
          component={SignInScreen}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen name="MainMenu" component={MainMenuScreen} />
        <Stack.Screen
          name="Game"
          component={GameScreen}
          options={{animation: 'none'}} // No animation → instant game start
        />
        <Stack.Screen
          name="GameOver"
          component={GameOverScreen}
          options={{animation: 'slide_from_bottom'}}
        />
        <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} />
        <Stack.Screen name="Achievements" component={AchievementsScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="DailyChallenge" component={DailyChallengeScreen} />
        <Stack.Screen name="PlayerProfile" component={PlayerProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
