import React, { useCallback, useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import IconButton from 'components/icon-button';
import PlusIcon from 'assets/svgs/plus.svg';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { createPinSection } from 'services/posts/create-pin-section';
import { showSuccessToast } from 'lib/utils/toast';
import usePinSections from 'services/posts/get-pin-sections';
import LoadingModal from 'components/modals/loading';

import FolderIcon from 'assets/svgs/folder.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import { deletePinSection } from 'services/posts/delete-pin-section';
import NoticeModal from 'components/NoticeModal';
import { IS_ANDROID } from 'lib/constants/platform';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function PinSectionsScreen({ navigation }: ScreenProps) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [inputValue, setInputValue] = useState<string>('');
  const { data, isLoading, refetch } = usePinSections();
  const [visibleNotice, setVisibleNotice] = useState<boolean>(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState<string>('');

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleCreateSection = async () => {
    try {
      if (inputValue) {
        await createPinSection(inputValue);
        refetch();
        showSuccessToast('The section has been successfully created');
        setInputValue('');
      }
    } catch (e) {
      console.error('Error create section: ' + e);
    }
  };

  const handleDeleteSection = async () => {
    try {
      if (selectedDeleteId) {
        await deletePinSection(selectedDeleteId);
        refetch();
        setVisibleNotice(false);
        setSelectedDeleteId('');
        handleCloseSheet();
        showSuccessToast('The section has been successfully deleted');
      }
    } catch (e) {
      console.error('Error delete section: ' + e);
    }
  };

  const handleNavigateToSection = (sectionId: string) => {
    navigation.navigate('PinSection', { sectionId });
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="Pin sections"
        customHandle={() => navigation.goBack()}
        rightElement={
          <IconButton onPress={handleOpenSheet}>
            <PlusIcon width={15} height={15} />
          </IconButton>
        }
      />
      {isLoading && <LoadingModal />}
      <View className="mx-4 mt-3">
        {/* @ts-ignore */}
        {data?.data?.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => handleNavigateToSection(item?.id)}
            className="flex-row items-center justify-between bg-secondary-bg rounded-lg mb-3 border border-gray-2 px-4 py-3">
            <View className="flex-row items-center">
              <FolderIcon width={24} height={24} />
              <Text className="ml-2 font-sans text-base font-normal text-lm-primary">
                {item.section_name}
              </Text>
            </View>
            <IconButton
              onPress={() => {
                setVisibleNotice(true);
                setSelectedDeleteId(item.section_name);
              }}>
              <TrashIcon color="white" width={22} height={22} />
            </IconButton>
          </TouchableOpacity>
        ))}
      </View>
      <ActionSheet ref={sheetRef} height={IS_ANDROID ? 290 : 260} isLine>
        <View className="flex-col">
          <Text className="font-inter text-sm font-normal text-gray-5 mt-6 mb-2">
            Section name
          </Text>
          <TextInput
            value={inputValue}
            onChangeText={setInputValue}
            placeholder="Section name"
            placeholderTextColor="#ffffff33"
            className="rounded-lg h-[48px] bg-blue-6 border-gray-2 text-lm-primary font-inter text-sm font-normal pl-4"
          />
        </View>
        <TouchableOpacity
          className="bg-red-1 rounded-lg justify-center items-center h-[49px] mt-9"
          onPress={handleCreateSection}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Create section
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="rounded-lg justify-center items-center h-[49px] mt-2"
          onPress={handleCloseSheet}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Cancel
          </Text>
        </TouchableOpacity>
      </ActionSheet>
      <NoticeModal
        isOpen={visibleNotice}
        setIsOpen={setVisibleNotice}
        type="bad"
        title="You are going to delete section. Are you sure?"
        btnText="DELETE"
        handleBtnClick={handleDeleteSection}
      />
    </SafeAreaView>
  );
}

export default PinSectionsScreen;
