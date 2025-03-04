import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';

import type { RootStackScreenProps } from 'types/navigation';
import type { MenuSheetButtonProps } from 'components/popup-buttons';

import PostIcon from 'assets/svgs/postChat.svg';
import CopyIcon from 'assets/svgs/copyLight.svg';
import SoundIcon from 'assets/svgs/sound.svg';
import { GestureResponderEvent } from 'react-native';

interface BottomBtnsProps {
  menuSheetRef: React.RefObject<BottomSheetModal> | null;
}

function BottomBtns({ menuSheetRef }: BottomBtnsProps) {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const bottomBtns: MenuSheetButtonProps[] = [
    {
      icon: <PostIcon />,
      text: 'Create Post',
      onPress: (e?: GestureResponderEvent) => {
        if (e) {
          e.preventDefault();
        }
        handleSheetDismiss();
        navigation.navigate('AddPost' as any, {
          screen: 'AddPostScreen'
        });
      }
    },
    {
      icon: <CopyIcon />,
      text: 'Create Story',
      onPress: (e?: GestureResponderEvent) => {
        if (e) {
          e.preventDefault();
        }
        handleSheetDismiss();
        navigation.navigate('AddStory' as any, {
          screen: 'AddStoryScreen'
        });
      }
    },
    {
      icon: <SoundIcon />,
      text: 'Adv Campaigns',
      onPress: (e?: GestureResponderEvent) => {
        if (e) {
          e.preventDefault();
        }
        handleSheetDismiss();
        navigation.navigate('AdCampaigns' as any, {
          screen: 'AdCampaignsScreen'
        });
      }
    }
  ];

  const handleSheetDismiss = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  return (
    <MenuSheet ref={menuSheetRef} height={bottomBtns.length * 50}>
      {bottomBtns.map(btn => (
        <MenuSheetButton
          key={btn.text}
          icon={btn.icon}
          text={btn.text}
          onPress={btn.onPress}
        />
      ))}
    </MenuSheet>
  );
}

export default BottomBtns;
