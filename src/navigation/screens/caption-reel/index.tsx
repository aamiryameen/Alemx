import { useEffect, useState } from 'react';
import {
    Animated,
    Keyboard,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { RootStackScreenProps } from 'types/navigation';
import { ReelCreateData } from '../add-reel';
import GalleryIcon from 'assets/svgs/gallery-story.svg';
import FileIcon from 'assets/svgs/file.svg';
import CancelCaptionReel from 'components/cancel-caption-reel';
import { SafeAreaView } from 'react-native-safe-area-context';
import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import ArrowIcon from 'assets/svgs/arrow-down.svg';
import TextPrimary from 'components/typography/text-primary';

function CaptionReelScreen({
    route,
    navigation
}: RootStackScreenProps<'CaptionReel'>) {
    const { reel, setReel } = route.params;

    const [keyboardHeight] = useState(new Animated.Value(0));
    const [tempCaption, setTempCaption] = useState('');
    const [isVisibleNotice, setIsVisibleNotice] = useState(false);

    function handleSaveCaption() {
        setReel((prev: ReelCreateData) => ({ ...prev, caption: tempCaption }));
        handleSheetDismiss();
    }

    function handleSheetDismiss() {
        navigation.goBack();
    }

    function handleDeleteChanges() {
        if (reel.caption) {
            setTempCaption(reel.caption);
        }
        setIsVisibleNotice(false);
        handleSheetDismiss();
    }

    useEffect(() => {
        const keyboardWillShowListener = Keyboard.addListener(
            'keyboardWillShow',
            event => {
                keyboardHeight.setValue(event.endCoordinates.height - 20);
            }
        );

        const keyboardWillHideListener = Keyboard.addListener(
            'keyboardWillHide',
            () => {
                keyboardHeight.setValue(0);
            }
        );

        return () => {
            keyboardWillShowListener.remove();
            keyboardWillHideListener.remove();
        };
    }, []);

    useEffect(() => {
        setTempCaption(reel.caption);
    }, [reel.caption]);

    return (
        <SafeAreaView className='flex-1' edges={['top', 'bottom', 'left', 'right']}>
            <View className='flex-row items-center justify-between px-[17px]'>
                <IconButton onPress={() => setIsVisibleNotice(true)}>
                    <ArrowIcon
                        width={30}
                        height={30}
                        color='white'
                        className='rotate-90'
                    />
                </IconButton>
                <TextPrimary
                    className='text-xl font-int-regular ml-3 bottom-[1px]'
                    numberOfLines={1}
                    ellipsizeMode='tail'>
                    {`${tempCaption ? tempCaption.length : 0}/1000`}
                </TextPrimary>
                <TouchableOpacity
                    onPress={handleSaveCaption}>
                    <Text className='font-inter font-normal text-[17px] text-lm-primary'>
                        Done
                    </Text>
                </TouchableOpacity>
            </View>
            <Animated.View
                style={{ paddingBottom: keyboardHeight }}
                className='flex-1 relative px-4'>

                <View className='flex-1 mt-4'>
                    <TextInput
                        multiline
                        autoFocus
                        scrollEnabled={true}
                        value={tempCaption}
                        onChangeText={text => {
                            if (text.length <= 1000) {
                                setTempCaption(text);
                            }
                        }}
                        textAlignVertical='top'
                        placeholderTextColor='rgba(255,255,255,0.6)'
                        className='p-2 font-inter font-normal text-[15px] text-lm-primary w-full min-h-[100px]'
                        onStartShouldSetResponder={() => false}
                    />
                </View>
                <View className='border-t border-blue-2 flex-row items-center p-[16px] mx-[-16px]'>
                    <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl'>
                        <GalleryIcon width={15} height={15} />
                        <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
                            Media
                        </Text>
                    </View>
                    <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl mx-3'>
                        <Text className='font-inter font-normal text-[13px] text-lm-primary'>
                            #
                        </Text>
                        <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
                            Hashtag
                        </Text>
                    </View>
                    <View className='flex-row items-center py-[7px] px-[10px] bg-blue-2 rounded-xl'>
                        <FileIcon width={15} height={15} color='white' />
                        <Text className='font-inter font-normal text-[13px] text-lm-primary ml-2'>
                            File
                        </Text>
                    </View>
                </View>
            </Animated.View>
            {isVisibleNotice && (
                <CancelCaptionReel
                    isOpen={isVisibleNotice}
                    setIsOpen={() => setIsVisibleNotice(false)}
                    handleDelete={handleDeleteChanges}
                />
            )}
        </SafeAreaView>
    );
}

export default CaptionReelScreen;
