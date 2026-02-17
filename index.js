/**
 * Sky Pulse — Entry Point
 * @format
 */

import 'expo-dev-client';
import {AppRegistry} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import App from './App';
import {name as appName} from './app.json';

// Required for Old Architecture: register background handler before AppRegistry
// Without this, Firebase Messaging fires events before the JS bridge is ready
// causing "Attempting to call JS function" RuntimeException
messaging().setBackgroundMessageHandler(async () => {});

AppRegistry.registerComponent(appName, () => App);
