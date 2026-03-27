/**
 * Sky Pulse — Auth Service
 *
 * Handles Google Sign-In and Firebase anonymous auth.
 *
 * PREREQUISITE: npm install @react-native-google-signin/google-signin
 * Then replace GOOGLE_WEB_CLIENT_ID below with the value from:
 *   Firebase Console → Project settings → General → Web API key (OAuth client ID)
 */

import auth from '@react-native-firebase/auth';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {usePlayerStore} from '@/store/playerSlice';
import {StorageService} from './StorageService';

const GOOGLE_WEB_CLIENT_ID =
  '657449722377-kr5trhkgk8kfthio17icq6r4f88o0g0u.apps.googleusercontent.com';

const ADMIN_EMAIL = 'smnss3241@gmail.com';

const ALL_SKIN_IDS = [
  'default',
  'skin_blue',
  'skin_red',
  'skin_gold',
  'skin_neon',
  'skin_dragon',
  'skin_pioneer',
  'skin_warrior',
];

export const AuthService = {
  /**
   * Call once at app start (e.g. in firebase.ts initFirebase).
   */
  configure(): void {
    GoogleSignin.configure({webClientId: GOOGLE_WEB_CLIENT_ID});
  },

  isGoogleSignInAvailable(): boolean {
    return true;
  },

  /**
   * Sign in with Google. If the current session is anonymous, links the
   * anonymous account to the Google credential so all local progress is preserved.
   * Returns true on success.
   */
  async signInWithGoogle(): Promise<boolean> {
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      if (response.type !== 'success') {
        console.log('[Auth] Sign-in cancelled by user');
        return false;
      }

      const credential = auth.GoogleAuthProvider.credential(response.data.idToken);
      const currentUser = auth().currentUser;

      if (currentUser?.isAnonymous) {
        try {
          // Link anonymous session → Google account. UID stays the same.
          await currentUser.linkWithCredential(credential);
        } catch (linkError: any) {
          if (linkError?.code === 'auth/credential-already-in-use') {
            // This Google account already has a Firebase account — sign into it instead
            console.log('[Auth] Credential already in use, signing in directly');
            await auth().signInWithCredential(credential);
          } else {
            throw linkError;
          }
        }
      } else {
        await auth().signInWithCredential(credential);
      }

      const user = auth().currentUser!;
      const {setUserId, setDisplayName, setAuthState} = usePlayerStore.getState();
      setUserId(user.uid);
      setDisplayName(user.displayName ?? 'Player');
      setAuthState('google');

      // Grant admin privileges if applicable
      await this.applyAdminPrivileges();

      console.log('[Auth] Signed in as:', user.displayName, user.uid);
      return true;
    } catch (error: any) {
      console.error(
        '[Auth] Google sign-in failed — code:',
        error?.code,
        'message:',
        error?.message,
      );
      return false;
    }
  },

  /**
   * Signs out and reverts to anonymous auth so gameplay continues uninterrupted.
   * Clears the one-time prompt flag so sign-in prompts appear again.
   */
  async signOut(): Promise<void> {
    try {
      try {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      } catch {}
      await auth().signOut();
      // Revert to anonymous — app stays fully functional
      await auth().signInAnonymously();
      const user = auth().currentUser;
      const {setUserId, setDisplayName, setAuthState} = usePlayerStore.getState();
      setUserId(user?.uid ?? '');
      setDisplayName('Player');
      setAuthState('anonymous');
      // Reset prompted flag → prompts will appear again in the next session
      await StorageService.clearSignInPrompted();
    } catch (error) {
      console.error('[Auth] Sign-out failed:', error);
    }
  },

  /**
   * Subscribes to Firebase auth state changes and syncs to the player store.
   * Returns the unsubscribe function — call it on app unmount.
   */
  listenAuthState(): () => void {
    return auth().onAuthStateChanged(user => {
      if (!user) return;
      const {setUserId, setDisplayName, setAuthState} = usePlayerStore.getState();
      setUserId(user.uid);
      setDisplayName(user.displayName ?? 'Player');
      setAuthState(user.isAnonymous ? 'anonymous' : 'google');
    });
  },

  /**
   * If the current user's email matches the admin email, unlock all
   * skins, remove ads, zen mode, and starter pack — full dev access.
   */
  async applyAdminPrivileges(): Promise<void> {
    const user = auth().currentUser;
    if (!user?.email || user.email.toLowerCase() !== ADMIN_EMAIL) return;

    console.log('[Auth] Admin user detected — granting all privileges');
    const player = usePlayerStore.getState();

    // Unlock all skins
    for (const skinId of ALL_SKIN_IDS) {
      player.unlockSkin(skinId);
      await StorageService.addOwnedSkin(skinId);
    }

    // Enable premium features
    player.setRemoveAds(true);
    player.setZenMode(true);
    player.setStarterPackPurchased(true);

    await StorageService.setRemoveAds(true);
    await StorageService.setZenMode(true);
    await StorageService.setStarterPack(true);
  },

  isAnonymous(): boolean {
    return auth().currentUser?.isAnonymous ?? true;
  },

  getCurrentUser() {
    return auth().currentUser;
  },
};
