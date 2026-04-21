import {
  AppIcon,
  AppText,
  AppTouchable,
  AppView
} from '@app/walletFeature/wallet/common/components';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useAppTheme } from '@app/walletFeature/wallet/common/theme';
import { FC } from 'react';
import { AppScreenProps } from '@app/walletFeature/wallet/common/components/AppScreen/components/types';
import { WalletParamList } from '@app/walletFeature/wallet/navigation/types';

export const HeaderComponent: FC<AppScreenProps> = ({ title }) => {
  const { canGoBack, goBack } =
    useNavigation<NavigationProp<WalletParamList>>();
  const { colors } = useAppTheme();

  return (
    <AppView
      height={42}
      width='100%'
      flexDirection='row'
      alignItems='flex-end'
      justifyContent='space-between'
      paddingHorizontal={16}
      marginBottom={10}
      backgroundColor={colors.primary}>
      <AppTouchable
        disabled={!canGoBack()}
        onPress={goBack}
        flexDirection='row'
        alignItems='center'>
        {canGoBack() && (
          <AppIcon marginRight={12} name='ArrowLeft' color={colors.white} />
        )}
        {!!title && <AppText textStyle='regular_21_22'>{title}</AppText>}
      </AppTouchable>
    </AppView>
  );
};
