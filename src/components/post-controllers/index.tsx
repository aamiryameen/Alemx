import React, { useCallback, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import HeartFullIcon from 'assets/svgs/heartFull.svg';
import MessageIcon from 'assets/svgs/message.svg';
import RepostIcon from 'assets/svgs/repost.svg';
import DollarBtnIcon from 'assets/svgs/dollarBtn.svg';
import BtcBtnIcon from 'assets/svgs/btcBtn.svg';
import ScheduleBtnIcon from 'assets/svgs/scheduleBtn.svg';
import { PostData } from 'types/services/posts';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Comments from 'components/comments';

interface PostControllersData {
  st: string;
  post: PostData;
}

function PostControllers({ st, post }: PostControllersData) {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    setIsSheetOpen(true);
  }, []);

  return (
    <View className={`flex flex-row justify-between items-center mx-3 ${st}`}>
      <View className="flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl">
        <View className="flex flex-row items-center">
          <TouchableOpacity>
            {/* {isLike ? <HeartFullIcon /> : <HeartIcon />} */}
            <HeartFullIcon />
          </TouchableOpacity>
          <Text className="font-inter text-sm font-normal text-lm-primary ml-2">
            {post?.total_likes}
          </Text>
        </View>
        <TouchableOpacity
          className="flex flex-row items-center ml-3"
          onPress={handleOpenSheet}>
          <MessageIcon color="white" />
          <Text className="font-inter text-sm font-normal text-lm-primary ml-2">
            {post?.total_comments}
          </Text>
        </TouchableOpacity>
        <View className="flex flex-row items-center ml-3">
          <TouchableOpacity>
            <RepostIcon />
          </TouchableOpacity>
          <Text className="font-inter text-sm font-normal text-lm-primary ml-2">
            12+
          </Text>
        </View>
      </View>
      <View className="flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl">
        <TouchableOpacity>
          <DollarBtnIcon color="rgba(255, 199, 0, 1)" />
        </TouchableOpacity>
        <View className="w-[1px] h-6 bg-blue-2 mx-3" />
        <TouchableOpacity>
          <BtcBtnIcon />
        </TouchableOpacity>
        <View className="w-[1px] h-6 bg-blue-2 mx-3" />
        <TouchableOpacity>
          <ScheduleBtnIcon />
        </TouchableOpacity>
      </View>
      <Comments
        sheetRef={sheetRef}
        postId={post?.id}
        isSheetOpen={isSheetOpen}
      />
    </View>
  );
}

export default PostControllers;
