package com.skypulse

import android.app.Application
import android.content.res.Configuration
import android.util.Log

import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.ReactHost
import com.facebook.react.common.ReleaseLevel
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint
import com.facebook.react.defaults.DefaultReactNativeHost

import expo.modules.ApplicationLifecycleDispatcher
import expo.modules.ReactNativeHostWrapper

class MainApplication : Application(), ReactApplication {

  override val reactNativeHost: ReactNativeHost = ReactNativeHostWrapper(
      this,
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
            }

          override fun getJSMainModuleName(): String = ".expo/.virtual-metro-entry"

          override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

          override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
      }
  )

  override val reactHost: ReactHost
    get() = ReactNativeHostWrapper.createReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    installBridgeTeardownGuard()
    DefaultNewArchitectureEntryPoint.releaseLevel = try {
      ReleaseLevel.valueOf(BuildConfig.REACT_NATIVE_RELEASE_LEVEL.uppercase())
    } catch (e: IllegalArgumentException) {
      ReleaseLevel.STABLE
    }
    loadReactNative(this)
    ApplicationLifecycleDispatcher.onApplicationCreate(this)
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig)
  }

  /**
   * In Old Architecture React Native, native modules (Firebase Messaging, FCM token refresh, etc.)
   * can fire callbacks into the JS bridge on a background thread. If the bridge is being torn down
   * (e.g., during a dev-client bundle reload), the JS message queue thread throws:
   *   java.lang.RuntimeException: Attempting to call JS function
   *
   * This guard catches that specific exception on any thread to prevent a full app crash.
   * The JS bundle reload will continue normally — the exception is benign during teardown.
   *
   * NOTE: Only active in debug builds. Production builds use the New Architecture where
   * this class of error does not occur.
   */
  private fun installBridgeTeardownGuard() {
    if (!BuildConfig.DEBUG) return

    val defaultHandler = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
      val msg = throwable.message ?: ""
      if (msg.contains("Attempting to call JS function") ||
          msg.contains("CatalystInstance has been destroyed")) {
        // Benign bridge-teardown race — log and swallow so the dev bundle can reload
        Log.w("SkyPulse", "Bridge teardown race caught on thread '${thread.name}' — safe to ignore: $msg")
        return@setDefaultUncaughtExceptionHandler
      }
      // All other exceptions use the default handler (crash reporter / logcat)
      defaultHandler?.uncaughtException(thread, throwable)
    }
  }
}
