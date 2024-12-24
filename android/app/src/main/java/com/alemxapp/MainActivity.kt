package com.alemxapp

import android.os.Bundle
import com.facebook.FacebookSdk
import com.facebook.appevents.AppEventsLogger
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.zoontek.rnbootsplash.RNBootSplash
import expo.modules.ReactActivityDelegateWrapper

class MainActivity : ReactActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        // Инициализация Facebook SDK
        FacebookSdk.setApplicationId("1054857973079905") // Укажите ваш App ID
        FacebookSdk.sdkInitialize(this) // Рекомендуется заменить на `fullyInitialize()`
        AppEventsLogger.activateApp(application)

        super.onCreate(null)
        RNBootSplash.init(this, R.style.BootTheme)
    }

    /**
     * Возвращает имя главного компонента, зарегистрированного из JavaScript.
     * Это используется для отрисовки компонента.
     */
    override fun getMainComponentName(): String = "Alemx"

    /**
     * Возвращает экземпляр [ReactActivityDelegate].
     * Используется [DefaultReactActivityDelegate] для активации новой архитектуры.
     */
    override fun createReactActivityDelegate(): ReactActivityDelegate =
        ReactActivityDelegateWrapper(
            this,
            BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
            DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
        )
}
