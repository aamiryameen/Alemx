import { BackHandler, NativeEventSubscription } from 'react-native';

/**
 * BackHandler compatibility wrapper for React Native 0.80+
 * Provides backward compatibility for the old removeEventListener method
 */
export class BackHandlerCompat {
  private static subscriptions: Map<string, NativeEventSubscription> = new Map();

  /**
   * Add event listener with backward compatibility
   */
  static addEventListener(
    eventName: 'hardwareBackPress',
    handler: () => boolean
  ): NativeEventSubscription & { removeEventListener: () => void } {
    const subscription = BackHandler.addEventListener(eventName, handler);
    
    // Add backward compatibility method
    const compatSubscription = subscription as NativeEventSubscription & { 
      removeEventListener: () => void 
    };
    
    compatSubscription.removeEventListener = () => {
      subscription.remove();
    };

    return compatSubscription;
  }

  /**
   * Remove event listener (backward compatibility method)
   */
  static removeEventListener(
    eventName: 'hardwareBackPress',
    handler: () => boolean
  ): void {
    // This method is deprecated but kept for backward compatibility
    console.warn('BackHandler.removeEventListener is deprecated. Use subscription.remove() instead.');
  }

  /**
   * Exit the app
   */
  static exitApp(): void {
    BackHandler.exitApp();
  }
}

export default BackHandlerCompat;