import {
  AppIcon,
  AppText,
  AppView,
  useAppBottomDrawer
} from '@app/walletFeature/wallet/common/components';
import { AccountValue } from '@app/walletFeature/wallet/screens/Wallet/components/AccountValue/AccountValue';
import { useAppTheme } from '@app/walletFeature/wallet/common/theme';
import { useCallback, useEffect } from 'react';
import { SettingsModalContent } from '@app/walletFeature/wallet/modals/SettingsModalContent/SettingsModalContent';
import {
  getUnifiedBalanceByNetworkThunk,
  getUnifiedBalanceThunk
} from '@app/walletFeature/wallet/redux/thunks';
import { useAppDispatch } from '@app/walletFeature/wallet/common/redux';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { WalletParamList } from '@app/walletFeature/wallet/navigation/types';
import { WalletRoute } from '@app/walletFeature/wallet/navigation/constants';
import { BalancesList } from '@app/walletFeature/wallet/components/BalancesList/BalancesList';
import { UnifiedBalanceByNetworkDto } from '@app/walletFeature/wallet/redux/types';

export function DigitalAssetsTab() {
  const { colors } = useAppTheme();
  const { openBottomDrawer } = useAppBottomDrawer();
  const { navigate } = useNavigation<NavigationProp<WalletParamList>>();
  const dispatch = useAppDispatch();

  const onOpenSettings = useCallback(() => {
    openBottomDrawer({
      body: <SettingsModalContent />,
      closeOnBackdropPress: true,
      title: 'Wallet settings'
    });
  }, [openBottomDrawer]);

  const onPress = useCallback(
    (item: UnifiedBalanceByNetworkDto) => {
      navigate(WalletRoute.WalletDetails, { item });
    },
    [navigate]
  );

  const onPressPlaceholderButton = useCallback(() => {
    navigate(WalletRoute.Deposit);
  }, [navigate]);

  useEffect(() => {
    void dispatch(getUnifiedBalanceThunk());
    void dispatch(getUnifiedBalanceByNetworkThunk());
  }, [dispatch]);

  return (
    <AppView flex={1}>
      <AccountValue />
      <AppView
        marginVertical={15}
        flexDirection='row'
        alignItems='center'
        justifyContent='space-between'>
        <AppText textStyle='regular_12_18' color={colors.inputLabelColor}>
          Cryptocurrencies
        </AppText>
        <AppIcon
          onPress={onOpenSettings}
          name='Settings'
          color={colors.inputLabelColor}
        />
      </AppView>
      <BalancesList
        hasRefreshControl
        onPressPlaceholderButton={onPressPlaceholderButton}
        hasAssets
        hideZeroBalance
        onPress={onPress}
      />
    </AppView>
  );
}
