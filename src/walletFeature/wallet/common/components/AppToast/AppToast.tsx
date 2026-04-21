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
            colors={['#FFFFFF33', '#33304A']}
            start={{ x: 1, y: 1 }}
            end={{ x: 1, y: 1 }}
            angle={190}
            useAngle={true}
            angleCenter={{ x: 0.5, y: 0.5 }}
            style={{
              borderRadius: 30,
              borderWidth: 1,
              borderColor: '#FFFFFF33',
              // Fixed size to prevent layout jumps
              width: '44%',
              height: 'auto',
              paddingHorizontal: 16,
              paddingVertical: 16,
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'center',
             

              // angle: 90,
            }}
          >
            
            {toast.type === 'error' ? (
              <AppIcon name="Warning" color="white" height={32} width={32} />
            ) : (
              <AppIcon name="Check" color="white" height={32} width={32} />
            )}
            <AppText {...toastProps.text} marginTop={8} lineHeight={24} fontSize={16} fontWeight={500} textAlign="center">
              {toast.message}
            </AppText>
          </LinearGradient>
        </AppTouchable>
      )}
    </AppToastContext.Provider>
  );
};
