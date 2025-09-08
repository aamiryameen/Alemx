package com.alemxapp

import android.content.Intent
import android.os.Bundle
import com.facebook.FacebookSdk
import com.facebook.appevents.AppEventsLogger
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.zoontek.rnbootsplash.RNBootSplash
import expo.modules.ReactActivityDelegateWrapper
import com.swmansion.gesturehandler.react.RNGestureHandlerEnabledRootView

class MainActivity : ReactActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        android.util.Log.d("DEEPLINK", "Intent: " + intent?.dataString)
        FacebookSdk.setApplicationId("1177885057033674") 
        FacebookSdk.sdkInitialize(this)
        AppEventsLogger.activateApp(application)

        super.onCreate(null)
        RNBootSplash.init(this, R.style.BootTheme)
    }

    override fun getMainComponentName(): String = "Alemx"

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        ReactActivityDelegateWrapper(
            this,
            BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
            DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
        )
}
