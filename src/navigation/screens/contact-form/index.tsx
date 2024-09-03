import React, {
  useRef,
  useMemo,
  useState,
  useCallback,
} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Asset, launchImageLibrary } from 'react-native-image-picker';

import useUser from 'store/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import { bytesToKB } from 'lib/utils/bytes-to-kb';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import PickerInput from 'components/form/picker-input';
import SuccessModal from 'components/modals/success-modal';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TextSecondary from 'components/typography/text-secondary';
import { contactFormSchema } from 'lib/validations/contact-form';
import { CONTACT_FORM_ISSUES } from 'lib/constants/contact-issues';
import useContactSupport from 'services/contact/use-contact-support';
import TextInputMultiline from 'components/form/text-input/multiline';
import type { ContactFormData } from 'types/form/contact-form';
import type { ContactSupportStackScreenProps } from 'types/navigation';
import PlusIcon from 'assets/svgs/plus.svg';
import CloseIcon from 'assets/svgs/close.svg';
import AttachIcon from 'assets/svgs/attachment.svg';


type CustomAsset = Asset & {
  uid: number;
};

const fileMargin = 12;
const screenHorizontalPadding = 20;
const width = Dimensions.get('screen').width;

function ContactFormScreen({ navigation }: ContactSupportStackScreenProps<'ContactForm'>) {
  const user = useUser(state => state.user);

  const [files, setFiles] = useState<CustomAsset[]>([]);
  const pickerSheetRef = useRef<BottomSheetModal>(null);
  const [successModalVisible, toggleSuccessModalVisible] = useToggle(false);

  const fileWidth = (width - (screenHorizontalPadding * 2) - fileMargin) / 2;

  const {
    control,
    setValue,
    handleSubmit,
    formState: { isValid }
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
  });

  const { mutate: sendContactEmail, isPending } = useContactSupport()

  const formData = useWatch({ control });
  const selectedIssue = formData.issue;

  const selectedIssueName = useMemo(
    () => selectedIssue ? CONTACT_FORM_ISSUES.find((issue) => issue.id === selectedIssue)?.issue : '',
    [selectedIssue]
  );

  const handlePresentPickerSheet = useCallback(() => {
    pickerSheetRef.current?.present();
  }, []);

  const handleDismissPickerSheet = useCallback(() => {
    pickerSheetRef.current?.dismiss();
  }, []);

  const handleImageSelect = useCallback(async () => {
    try {
      const { assets, errorCode } = await launchImageLibrary({
        mediaType: 'photo',
        presentationStyle: 'fullScreen',
        maxWidth: 500,
        maxHeight: 500,
        quality: 0.8,
        selectionLimit: 3 - files.length,
      });

      if (assets && assets.length > 0) {
        const newFiles = assets?.filter(asset => asset && asset.width && asset.height)
          .map(asset => {
            return {
              uid: Math.floor(Math.random() * Date.now()),
              ...asset,
            };
          }
        );

        setFiles((preFiles) => {
          return  [...preFiles, ...(newFiles ?? [])];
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
    handleDismissPickerSheet();
  }

  function handleDeleteFile(uid: number) {
    const newFiles = files.filter(file => file.uid != uid);

    setFiles(newFiles);
  }

  function handleSeeImage(uri: string) {
    navigation.navigate('ImageGallery', {
      images: [uri],
    });
  }

  function handleSend(data: ContactFormData) {
    const formData = new FormData();

    const contactData = {
      issue: selectedIssueName!,
      message: data.message,
      email: user?.email!,
    };

    if (files.length > 0) {
      files.forEach(file => {
        formData.append('files', {
          ...file,
          name: file?.fileName,
        });
      });
    }

    formData.append('data', JSON.stringify(contactData));

    sendContactEmail(formData, {
      onSuccess: () => {
        setValue('issue', '')
        setValue('message', '');

        if (files) {
          setFiles([]);
        }

        toggleSuccessModalVisible();
      },
      onError: () => {
        showErrorToast();
      },
    });
  }

  function handleCancel() {
    navigation.goBack();
  }

  return (
    <>
      {isPending && <LoadingModal />}
      <SafeAreaView className='flex-1' edges={['bottom']}>
        <ScrollView
          className='flex-1'
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View
            className='flex-1'
            style={{ paddingHorizontal: screenHorizontalPadding }}
          >
            <TextSecondary className='text-center mx-8 mt-5 mb-10'>
              We're here to help. Please fill out the form below, and our support team will get back to you as soon as possible.
            </TextSecondary>
            <PickerInput
              label='Issue'
              placeholder='Select ...'
              textValue={selectedIssueName}
              onPress={handlePresentPickerSheet}
              className='mb-5'
            />
            <TextInputMultiline
              name='message'
              label='Message'
              control={control}
              className='mb-5'
            />
            <TextSecondary className='mb-2'>
              Attach file
            </TextSecondary>
            <View className='flex-row flex-wrap h-[130px]'>
              {files.map((file, index) => (
                <TouchableOpacity
                  key={file.uid}
                  style={{
                    width: fileWidth,
                    marginLeft: index === 1 ? (fileMargin / 2) : 0,
                    marginRight: index === 0 ? (fileMargin / 2) : 0,
                  }}
                  onPress={() => handleSeeImage(file.uri!)}
                  className='h-12 flex-row items-center px-2 mb-4 border rounded-md border-brdr-primary-lm'
                >
                  <AttachIcon
                    width={20}
                    height={20}
                  />
                  <View className='flex-1 px-1'>
                    <TextPrimary
                      numberOfLines={1}
                      className='text-xs'
                    >
                      {file.fileName}
                    </TextPrimary>
                    <Caption className='uppercase text-[11px]'>
                      {file.type?.split('/')?.[1]}{`, ${bytesToKB(file.fileSize!)} KB`}
                    </Caption>
                  </View>
                  <IconButton onPress={() => handleDeleteFile(file.uid)}>
                    <CloseIcon
                      width={16}
                      height={16}
                    />
                  </IconButton>
                </TouchableOpacity>
              ))}
              {files.length < 3 && (
                <TouchableOpacity
                  onPress={handleImageSelect}
                  className='w-12 h-12 items-center justify-center border border-dashed rounded border-brdr-primary-lm'
                >
                  <PlusIcon
                    width={12}
                    height={12}
                  />
                </TouchableOpacity>
              )}
            </View>
            <Button
              disabled={!isValid}
              onPress={handleSubmit(handleSend)}
            >
              Send
            </Button>
            <Button
              variant='secondary'
              className='mt-3'
              onPress={handleCancel}
            >
              Cancel
            </Button>
          </View>
        </ScrollView>
        <ActionSheet
          height={480}
          title='Issues'
          ref={pickerSheetRef}
        >
          {CONTACT_FORM_ISSUES.map(({ id, issue }) => {
            const selected = id == selectedIssue;

            return (
              <TouchableOpacity
                key={Math.random()}
                onPress={() => handleIssueSelectPress(id)}
                className={`w-full h-12 justify-center rounded-md mt-3 ${selected && 'bg-secondary-bg'}`}
              >
                <TextPrimary className='ml-4'>
                  {issue}
                </TextPrimary>
              </TouchableOpacity>
            )
          })}
        </ActionSheet>
      </SafeAreaView>
      <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message='Message successfully sent'
      />
    </>
  );
}

export default ContactFormScreen;
