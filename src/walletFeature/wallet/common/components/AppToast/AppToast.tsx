import React, { FC } from 'react';
import { WithElementChildren } from '@app/walletFeature/wallet/common/types';
import { AppIcon, AppView, AppText, AppTouchable } from '@app/walletFeature/wallet/common/components';

import { AppToastContext } from './context';
import { useAppToastProvider } from './useAppToastProvider';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from '@react-native-community/blur';

export const AppToastProvider: FC<WithElementChildren> = ({ children }) => {
  const { value, toast, top, toastProps, theme } = useAppToastProvider();

  const verticalProps =
    toast?.position === 'center'
      ? { top: 0 as const, bottom: 0 as const, justifyContent: 'center' as const }
      : toast?.position === 'bottom'
      ? { bottom: top, justifyContent: 'flex-end' as const }
      : { top, justifyContent: 'flex-start' as const };

  return (
    <AppToastContext.Provider value={value}>
      {children}
      {toast && toastProps && (
        <AppTouchable
          onPress={value.hideAll}
          elevation={3}
          shadowColor="#000"
          shadowOffset={{ width: 0, height: 10 }}
          shadowOpacity={0.5}
          shadowRadius={10}
          position="absolute"
          left={theme.screen.default.paddingHorizontal}
          right={theme.screen.default.paddingHorizontal}
          alignItems="center"
          pointerEvents="box-none"
          {...verticalProps}
        >
          
          <LinearGradient
            colors={['#2F3142', '#FFFFFF33']}
            start={{ x: 1, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={{
              borderRadius: 18,
              // Fixed size to prevent layout jumps
              width: 180,
              height: 110,
              paddingHorizontal: 8,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            
            {toast.type === 'error' ? (
              <AppIcon name="Warning" color="white" />
            ) : (
              <AppIcon name="Check" color="white" />
            )}
            <AppText {...toastProps.text} marginTop={8} textAlign="center" numberOfLines={2}>
              {toast.message}
            </AppText>
          </LinearGradient>
        </AppTouchable>
      )}
    </AppToastContext.Provider>
  );
};
