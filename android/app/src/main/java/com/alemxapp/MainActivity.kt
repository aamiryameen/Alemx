package com.alemxapp

import expo.modules.ReactActivityDelegateWrapper
import android.os.Bundle
import com.zoontek.rnbootsplash.RNBootSplash
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

// Import for Install Referrer
import com.android.installreferrer.api.InstallReferrerClient
import com.android.installreferrer.api.InstallReferrerStateListener
import com.android.installreferrer.api.ReferrerDetails
import com.facebook.react.bridge.Arguments
import com.facebook.react.modules.core.DeviceEventManagerModule.RCTDeviceEventEmitter

class MainActivity : ReactActivity() {

  private lateinit var referrerClient: InstallReferrerClient

  override fun onCreate(savedInstanceState: Bundle?) {
    RNBootSplash.init(this, R.style.BootTheme)
    super.onCreate(null)

    // Initialize Install Referrer Client
    referrerClient = InstallReferrerClient.newBuilder(this).build()
    
    // Connect to Install Referrer API
    referrerClient.startConnection(object : InstallReferrerStateListener {
      override fun onInstallReferrerSetupFinished(responseCode: Int) {
        when (responseCode) {
          InstallReferrerClient.InstallReferrerResponse.OK -> {
            try {
              // Fetch the referrer details
              val response: ReferrerDetails = referrerClient.installReferrer
              val referrerUrl = response.installReferrer
              val referrerClickTime = response.referrerClickTimestampSeconds
              val appInstallTime = response.installBeginTimestampSeconds
              val instantExperience = response.googlePlayInstantParam

              // Send the referrer data to JavaScript side
              sendReferrerToJS(referrerUrl, referrerClickTime, appInstallTime, instantExperience)
            } catch (e: Exception) {
              e.printStackTrace()
            }
          }
          InstallReferrerClient.InstallReferrerResponse.FEATURE_NOT_SUPPORTED -> {
            // Handle feature not supported case
          }
          InstallReferrerClient.InstallReferrerResponse.SERVICE_UNAVAILABLE -> {
            // Handle service unavailable case
          }
        }
      }

      override fun onInstallReferrerServiceDisconnected() {
        // Handle service disconnected
      }
    })
  }

  private fun sendReferrerToJS(referrerUrl: String, referrerClickTime: Long, installTime: Long, instantExperience: Boolean) {
    // Create a map to pass the referrer data to JavaScript
    val params = Arguments.createMap().apply {
      putString("referrerUrl", referrerUrl)
      putDouble("referrerClickTime", referrerClickTime.toDouble())
      putDouble("installTime", installTime.toDouble())
      putBoolean("instantExperience", instantExperience)
    }

    // Emit the event to JavaScript
    reactInstanceManager.currentReactContext?.getJSModule(RCTDeviceEventEmitter::class.java)
      ?.emit("InstallReferrerReceived", params)
  }

  override fun getMainComponentName(): String = "Alemx"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      ReactActivityDelegateWrapper(
        this,
        BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
      )
}
