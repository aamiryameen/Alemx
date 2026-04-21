import React, {
  memo,
  useMemo,
  useState,
  createRef,
  useCallback,
  useRef
} from 'react';
import { View, Keyboard, TextInput, BackHandler } from 'react-native';
import { useDispatch } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';

import { sendTypingStatus, sendTypingStatusGone } from 'lib/utils/chat';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import CHAT_CONFIG from 'lib/chat/config';
import EmojiOverlay from './emoji-overlay';
import IconButton from 'components/icon-button';
import SendIcon from 'assets/svgs/send-btn.svg';
// import { audioRecord } from 'lib/constants/chat';
import {
  // useAudioRecording,
  useTextMessage
} from '@store/redux/reduxHook';
import { setTextMessage } from '@store/redux/draftSlice';
import { handleSendTextMessage } from 'lib/mirrorfly-utils';
// import AudioRecorderButton from 'components/audio-recorder';
import EmojiIcon from 'assets/svgs/emoji-icon.svg';

export const chatInputRef = createRef<TextInput>();

interface Props {
  chatUser: string;
  image: string;
  nickName: string;
  userId: string;
}

function ChatInput({ chatUser, image, nickName, userId }: Props) {
  const user = useUser(state => state.user);
  const [isTyping, setIsTyping] = useState(false);
  // const isAudioRecording = useAudioRecording(userId);

  const dispatch = useDispatch();
  const message = useTextMessage(userId) || '';
  const [isEmojiPickerShowing, setIsEmojiPickerShowing] = useState(false);

  const typingTimeoutRef = useRef<any>(null);

  function setMessage(text: string) {
    dispatch(setTextMessage({ userId, message: text }));
  }

  function handleEmojiPicker() {
    setIsEmojiPickerShowing(!isEmojiPickerShowing);

    if (isEmojiPickerShowing) {
      chatInputRef?.current?.focus();
    } else {
      Keyboard.dismiss();
    }
  }

  async function onChangeMessage(text: string) {
    if (message.length > 4096) return;
    setMessage(text);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    if (!isTyping) {
      setIsTyping(true);

      await sendTypingStatus(chatUser);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      sendTypingStatusGone(chatUser);
    }, CHAT_CONFIG.typingStatusGoneWaitTime);
  }

  function handleCloseEmojiWindow() {
    setIsEmojiPickerShowing(false);
  }

  function handleEmojiSelect(...emojis: [string]) {
    setMessage(message + emojis);
  }

  function handleSendMessage() {
    setMessage('');
    handleSendTextMessage({
      message: message.trim(),
      metadata: {
        images: `${user?.profile_photo}-p-${image}`,
        nickNames: `${user?.nickname}-n-${nickName}`,
        userIds: `${user?.user_id}-u-${userId}`
      }
    });
  }

  const renderSendButton = useMemo(() => {
    const hasMessage = !!message.trim();

    return hasMessage ? (
      <IconButton onPress={handleSendMessage} className='mr-1'>
        <SendIcon />
      </IconButton>
    ) : null;
  }, [message]);

  const RenderTextInput = useMemo(
    () => (
      <>
        <View
          className='flex-1 flex-row items-center h-12 p-2 mx-1 relative border rounded-lg border-brdr-primary-lm'
          // ${(isAudioRecording !== audioRecord.RECORDING && isAudioRecording !== audioRecord.PAUSED) && 'border rounded-lg border-brdr-primary-lm'}
        >
          {/* {(isAudioRecording !== audioRecord.RECORDING && isAudioRecording !== audioRecord.PAUSED) && (
          <> */}
          <IconButton className='mr-1' onPress={handleEmojiPicker}>
            <EmojiIcon
              stroke={
                isEmojiPickerShowing ? COLORS.lightBlue : COLORS.txtDmSecondary
              }
            />
          </IconButton>
          <TextInput
            ref={chatInputRef}
            value={message}
            onChangeText={onChangeMessage}
            placeholder='Type message...'
            placeholderTextColor={COLORS.txtDmTertiary}
            numberOfLines={1}
            onFocus={handleCloseEmojiWindow}
            className='flex-1 min-h-5 h-12 text-txt-dm-primary font-int-regular'
          />
          {renderSendButton}
          {/* </>
        )} */}
          {/* <AudioRecorderButton
          image={image}
          userId={userId}
          nickName={nickName}
          chatUser={chatUser}
        /> */}
        </View>
      </>
    ),
    [message, isEmojiPickerShowing]
  );

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (isEmojiPickerShowing) {
          setIsEmojiPickerShowing(false);
          return true;
        } else {
          return false;
        }
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [isEmojiPickerShowing])
  );

  return (
    <>
      <View className='flex-row w-full items-center border-t-[1px] border-brdr-primary-dm p-2'>
        <View className='flex-row flex-grow flex-shrink justify-center items-center'>
          {RenderTextInput}
        </View>
      </View>
      <EmojiOverlay
        state={message}
        setState={setMessage}
        visible={isEmojiPickerShowing}
        onClose={handleCloseEmojiWindow}
        onSelect={handleEmojiSelect}
        image={image || ''}
        nickName={nickName || ''}
        userId={userId || ''}
      />
    </>
  );
}

export default memo(ChatInput);
