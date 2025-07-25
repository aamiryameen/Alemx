# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

-keepattributes Signature
-keepattributes *Annotation*
-keepclassmembers class **.R$* {
  public static <fields>;
}
-keepclassmembers class * extends java.util.ListResourceBundle {
  protected Object[][] getContents();
}
-keep class com.google.android.gms.** { *; }
-keep class com.google.firebase.** { *; }
-dontwarn com.google.android.gms.**
-dontwarn com.google.firebase.**

-keep class com.android.installreferrer.api.** {
  *;
}

-keep class com.cloudwebrtc.webrtc.** { *; }
-keep class org.webrtc.** { *; }

-keep class io.realm.**  { * ;  }

-dontwarn io.branch.**

# Google Maps specific rules
-keep class com.google.android.gms.maps.** { *; }
-keep interface com.google.android.gms.maps.** { *; }

# TrackPlayer & ExoPlayer
-keep class com.doublesymmetry.trackplayer.** { *; }
-keep class com.google.android.exoplayer2.** { *; }
-keep class com.yourpackagename.** { *; } # замініть на ваш packageName, якщо є кастомний service
-dontwarn com.doublesymmetry.trackplayer.**
-dontwarn com.google.android.exoplayer2.**
