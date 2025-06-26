#import <React/RCTLinkingManager.h>

#import "AppDelegate.h"
#import "RNBootSplash.h"

#import <Firebase.h>

#import <React/RCTBundleURLProvider.h>

#import <RNBranch/RNBranch.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  NSLog(@"AppDelegate: didFinishLaunchingWithOptions called");
  if (launchOptions[UIApplicationLaunchOptionsURLKey]) {
    NSLog(@"AppDelegate: Launched with URL: %@", launchOptions[UIApplicationLaunchOptionsURLKey]);
  }
  
  // Initialize Firebase
  [FIRApp configure];

  // Initialize Branch
  // [RNBranch useTestInstance]; // Uncomment if you need to use the test environment for Branch
  [RNBranch initSessionWithLaunchOptions:launchOptions isReferrable:YES];

  self.moduleName = @"Alemx";
  // You can add your custom initial props in the dictionary below.
  // They will be passed down to the ViewController used by React Native.
  self.initialProps = @{};

  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@".expo/.virtual-metro-entry"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

- (UIView *)createRootViewWithBridge:(RCTBridge *)bridge
                          moduleName:(NSString *)moduleName
                           initProps:(NSDictionary *)initProps {
  UIView *rootView = [super createRootViewWithBridge:bridge
                                          moduleName:moduleName
                                           initProps:initProps];

  [RNBootSplash initWithStoryboard:@"BootSplash" rootView:rootView]; // Initialize the splash screen

  return rootView;
}

// Add Branch openURL method
- (BOOL)application:(UIApplication *)app openURL:(NSURL *)url options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  NSLog(@"AppDelegate: openURL called with URL: %@", url.absoluteString);
  [RNBranch application:app openURL:url options:options];
  return [RCTLinkingManager application:app openURL:url options:options];
}

// Add Branch continueUserActivity method
- (BOOL)application:(UIApplication *)application continueUserActivity:(NSUserActivity *)userActivity
 restorationHandler:(void (^)(NSArray<id<UIUserActivityRestoring>> * _Nullable))restorationHandler
{
  NSLog(@"AppDelegate: continueUserActivity called with URL: %@", userActivity.webpageURL.absoluteString);
  [RNBranch continueUserActivity:userActivity];
  return [RCTLinkingManager application:application
                  continueUserActivity:userActivity
                    restorationHandler:restorationHandler];
}

// Add method for older iOS versions
- (BOOL)application:(UIApplication *)application openURL:(NSURL *)url sourceApplication:(NSString *)sourceApplication annotation:(id)annotation
{
  NSLog(@"AppDelegate: openURL (old method) called with URL: %@", url.absoluteString);
  [RNBranch application:application openURL:url sourceApplication:sourceApplication annotation:annotation];
  return [RCTLinkingManager application:application openURL:url sourceApplication:sourceApplication annotation:annotation];
}

@end
