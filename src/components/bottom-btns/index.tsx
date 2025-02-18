import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import { IS_IOS } from 'lib/constants/platform';
import { RootStackScreenProps } from 'types/navigation';
import PostIcon from 'assets/svgs/postChat.svg';
import CopyIcon from 'assets/svgs/copyLight.svg';
import SoundIcon from 'assets/svgs/sound.svg';

interface BottomBtnsProps {
  isModalVisible: boolean;
  setIsModalVisible: (value: boolean) => void;
}

function BottomBtns({ isModalVisible, setIsModalVisible }: BottomBtnsProps) {
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  useFocusEffect(
    useCallback(() => {
      setIsModalVisible(false);
    }, [])
  );

  const bottomBtns: PopupButtonsData[] = [
    {
      icon: <PostIcon />,
      text: 'Create Post',
      handleEventClick: e => {
        e.preventDefault();
        setIsModalVisible(false);
        navigation.navigate('AddPost' as any, {
          screen: 'AddPostScreen'
        });
      }
    },
    {
      icon: <CopyIcon />,
      text: 'Create Story',
      handleEventClick: e => {
        e.preventDefault();
        setIsModalVisible(false);
        navigation.navigate('AddStory' as any, {
          screen: 'AddStoryScreen'
        });
      }
    },
    {
      icon: <SoundIcon />,
      text: 'Adv Campaigns',
      handleEventClick: e => {
        e.preventDefault();
        setIsModalVisible(false);
        navigation.navigate('AdCampaigns' as any, {
          screen: 'AdCampaignsScreen'
        });
      }
    }
  ];

  return (
    <PopupButtons
      isOpen={isModalVisible}
      st={`${IS_IOS ? 'bottom-[86px]' : 'bottom-[56px]'} w-[208px] h-auto`}
      styles={{
        left: '50%',
        transform: [{ translateX: -104 }],
        rowGap: 8
      }}
      data={bottomBtns}
    />
  );
}

export default BottomBtns;
