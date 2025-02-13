import React, { useRef, useMemo, useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Text,
  Animated
} from 'react-native';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';

import useUser from 'store/user';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import TextPrimary from 'components/typography/text-primary';
import { contactFormSchema } from 'lib/validations/contact-form';
import { CONTACT_FORM_ISSUES } from 'lib/constants/contact-issues';
import useContactSupport from 'services/contact/use-contact-support';
import TextInputMultiline from 'components/form/text-input/multiline';
import type { ContactFormData } from 'types/form/contact-form';
import type { MyProfileStackScreenProps } from 'types/navigation';
import PlusIcon from 'assets/svgs/plus.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';
import ScreenHeader from 'components/screen-header';
import ArrowIcon from 'assets/svgs/arrow-down.svg';

type CustomAsset = Asset & {
  uid: number;
};

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;

function ContactFormScreen({
  navigation
}: MyProfileStackScreenProps<'ContactSupportStack'>) {
  const user = useUser(state => state.user);
  const [files, setFiles] = useState<CustomAsset[]>([]);
  const fileWidth = (width - screenHorizontalPadding * 2 - fileMargin) / 2;
  const [isOpen, setIsOpen] = useState(false);
  const animationValue = useRef(new Animated.Value(0)).current;
  const [selectedPlaceholder, setSelectedPlaceholder] = useState<string>('');
  const {
    control,
    setValue,
    handleSubmit,
    formState: { isValid }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema)
  });

  const { mutate: sendContactEmail, isPending } = useContactSupport();

  const formData = useWatch({ control });
  const selectedIssue = formData.issue;

  const selectedIssueName = useMemo(
    () =>
      selectedIssue
        ? CONTACT_FORM_ISSUES.find(issue => issue.id === selectedIssue)?.issue
        : '',
    [selectedIssue]
  );

  const handleImageSelect = useCallback(async () => {
    try {
      const { assets, errorCode } = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        maxWidth: 500,
        maxHeight: 500,
        quality: 0.8,
        selectionLimit: 3 - files.length
      });

      if (assets && assets.length > 0) {
        const newFiles = assets
          ?.filter(asset => asset && asset.width && asset.height)
          .map(asset => {
            return {
              uid: Math.floor(Math.random() * Date.now()),
              ...asset
            };
          });

        setFiles(preFiles => {
          return [...preFiles, ...(newFiles ?? [])];
        });
      }

      if (errorCode) {
        showErrorToast('Camera can not be used in this device');
      }
    } catch (err) {
      console.warn(err);
    }
  }, [files]);

  function handleIssueSelectPress(id: string) {
    setValue('issue', id);
    toggleDropdown();
  }

  function handleDeleteFile(uid: number) {
    const newFiles = files.filter(file => file.uid != uid);

    setFiles(newFiles);
  }

  function handleSeeImage(uri: string) {
    navigation.navigate('ImageGallery', {
      images: [uri]
    });
  }

  function handleSend(data: ContactFormData) {
    const formData = new FormData();

    const contactData = {
      issue: selectedIssueName!,
      message: data.message,
      email: user?.email!
    };

    if (files.length > 0) {
      files.forEach(file => {
        formData.append('files', {
          ...file,
          name: file?.fileName
        });
      });
    }

    formData.append('data', JSON.stringify(contactData));

    sendContactEmail(formData, {
      onSuccess: () => {
        setValue('issue', '');
        setValue('message', '');

        if (files) {
          setFiles([]);
        }

        navigation.navigate('Profile', {
          sentContactEmail: true
        });
      },
      onError: () => {
        showErrorToast();
      }
    });
  }

  function handleCancel() {
    navigation.goBack();
  }

  const toggleDropdown = () => {
    Animated.timing(animationValue, {
      toValue: isOpen ? 0 : 1,
      duration: 300,
      useNativeDriver: false
    }).start();
    setIsOpen(!isOpen);
  };

  const dropdownHeight = animationValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 350]
  });

  return (
    <>
      {isPending && <LoadingModal />}
      <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
        <ScreenHeader
          title='Contact Support'
          rightElement={<View className='w-[32px]' />}
          st='flex-row justify-between'
          textStyles='text-center'
        />
        <ScrollView
          className='flex-1'
          bounces={false}
          showsVerticalScrollIndicator={false}>
          <View
            className='flex-1'
            style={{ paddingHorizontal: screenHorizontalPadding }}>
            <Text className='font-inter text-xs font-normal text-center mx-10 mt-4 text-gray-1'>
              We're here to help. Please fill out the form below, and our
              support team will get back to you as soon as possible.
            </Text>
            <Text className='font-inter text-xs font-normal text-gray-5 mb-2 mt-12'>
              Issue
            </Text>
            <TouchableOpacity
              className={`h-12 bg-primary-bg border ${
                isOpen ? 'border-red' : 'border-gray-2'
              } rounded-lg pl-5 pr-4 flex-row justify-between items-center`}
              onPress={toggleDropdown}>
              <Text
                className={`font-inter text-sm font-normal ${
                  selectedPlaceholder ? 'text-lm-primary' : 'text-gray-12'
                }`}>
                {!selectedPlaceholder ? 'Select ...' : selectedPlaceholder}
              </Text>
              <View className={`${isOpen ? 'rotate-180' : 'rotate-270'}`}>
                <ArrowIcon color='#CDD0DB' />
              </View>
            </TouchableOpacity>
            <Animated.View
              style={[{ height: dropdownHeight }]}
              className={`overflow-hidden mt-[6px] bg-primary-bg rounded-lg ${
                isOpen && 'border border-gray-2'
              }`}>
              <ScrollView
                className='pb-[29px] pt-5 px-4'
                contentContainerStyle={{
                  rowGap: 24
                }}
                nestedScrollEnabled={true}>
                {CONTACT_FORM_ISSUES.map((item, index) => (
                  <View
                    key={index}
                    className={`border-b border-blue-6 ${
                      index === CONTACT_FORM_ISSUES.length - 1 && 'mb-[59px]'
                    }`}>
                    <Text className='font-inter text-xs font-normal text-lm-primary'>
                      {item.title}
                    </Text>
                    <TouchableOpacity
                      className='mt-4 mb-3'
                      onPress={() => {
                        handleIssueSelectPress(item.id);
                        setSelectedPlaceholder(item.title);
                      }}>
                      <Text className='font-inter text-xs font-normal text-gray-1 pl-[10px]'>
                        {item.issue}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
            <TextInputMultiline
              name='message'
              label='Message'
              control={control}
              className='mb-5'
              st='mt-3'
            />
            <Text className='font-inter text-xs font-normal text-gray-5 mb-2'>
              Attach file
            </Text>
            <View className='flex-row flex-wrap h-[130px]'>
              {files.map((file, index) => (
                <TouchableOpacity
                  key={file.uid}
                  style={{
                    width: fileWidth,
                    marginLeft: index === 1 ? fileMargin / 2 : 0,
                    marginRight: index === 0 ? fileMargin / 2 : 0
                  }}
                  onPress={() => handleSeeImage(file.uri!)}
                  className='h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm'>
                  <AttachIcon width={20} height={20} />
                  <View className='flex-1 px-1 pl-[10px]'>
                    <TextPrimary numberOfLines={1} className='text-xs'>
                      {file.fileName}
                    </TextPrimary>
                    <Caption className='uppercase text-[11px]'>
                      {file.type?.split('/')?.[1]}
                      {`, ${bytesToKB(file.fileSize!)} KB`}
                    </Caption>
                  </View>
                  <IconButton onPress={() => handleDeleteFile(file.uid)}>
                    <CloseIcon width={16} height={16} />
                  </IconButton>
                </TouchableOpacity>
              ))}
              {files.length < 3 && (
                <TouchableOpacity
                  onPress={handleImageSelect}
                  className='w-12 h-12 items-center justify-center border border-dashed rounded border-brdr-primary-lm'>
                  <PlusIcon width={12} height={12} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>
        <TouchableOpacity
          className='bg-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-9'
          disabled={!isValid}
          onPress={handleSubmit(handleSend)}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            SEND
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={handleCancel}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            Cancel
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </>
  );
}

export default ContactFormScreen;
