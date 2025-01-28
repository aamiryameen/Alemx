import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import React, { LegacyRef, useCallback, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import usePinSections from 'services/posts/get-pin-sections';

import FolderIcon from 'assets/svgs/folder.svg';
import { addToPinSection } from 'services/posts/add-to-pin-section';
import { showSuccessToast } from 'lib/utils/toast';
import { createPinSection } from 'services/posts/create-pin-section';

const SelectPinSections = ({
  pinRef,
  postId,
}: {
  pinRef: LegacyRef<BottomSheetModal>;
  postId: number;
}) => {
  const { data, refetch } = usePinSections();
  const [activeSection, setActiveSection] = useState<string>('');

  const handleCloseSheet = useCallback(() => {
    //@ts-ignore
    pinRef.current?.dismiss();
  }, []);

  const handlePickSections = (id: string) => {
    if (activeSection === id) {
      setActiveSection('');
    } else {
      setActiveSection(id);
    }
  };

  const handleAddToSection = async () => {
    try {
      await addToPinSection(activeSection, postId);
      setActiveSection('');
      handleCloseSheet();
      showSuccessToast('You have successfully added a post to the section');
    } catch (e) {
      console.error('Error add to section: ' + e);
    }
  };

  const handleCreateSection = async () => {
    try {
      await createPinSection('Default section');
      refetch();
    } catch (e) {
      console.error('Error create section: ' + e);
    }
  };

  return (
    <ActionSheet ref={pinRef} height={550} isLine>
      {/* @ts-ignore */}
      {data?.data?.length > 0 ? (
        <ScrollView className="mx-4 mt-3">
          {/* @ts-ignore */}
          {data?.data?.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center justify-between bg-secondary-bg rounded-lg mb-3 border ${
                activeSection === item.section_name
                  ? 'border-red-1'
                  : 'border-gray-2'
              } px-4 py-3`}
              onPress={() => handlePickSections(item.section_name)}>
              <View className="flex-row items-center">
                <FolderIcon width={24} height={24} />
                <Text className="ml-2 font-sans text-base font-normal text-lm-primary">
                  {item.section_name}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <ScrollView>
          <Text className="font-inter text-base font-normal text-lm-primary text-center mx-[30px] mt-5">
            Before adding a post to a section, vm needs to create a section
          </Text>
        </ScrollView>
      )}
      {/* @ts-ignore */}
      {data?.data?.length > 0 ? (
        <TouchableOpacity
          className="bg-red-1 rounded-lg justify-center items-center h-[49px] mt-9"
          onPress={handleAddToSection}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Add to section
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          className="bg-red-1 rounded-lg justify-center items-center h-[49px] mt-9"
          onPress={handleCreateSection}>
          <Text className="font-inter text-sm font-semibold text-lm-primary">
            Create default section
          </Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        className="rounded-lg justify-center items-center h-[49px] mt-2 mb-[40px]"
        onPress={handleCloseSheet}>
        <Text className="font-inter text-sm font-semibold text-lm-primary">
          Cancel
        </Text>
      </TouchableOpacity>
    </ActionSheet>
  );
};

export default SelectPinSections;
