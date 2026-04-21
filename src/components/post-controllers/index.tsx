import React, { useCallback, useRef, useState, useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { BottomSheetModal } from '@gorhom/bottom-sheet';

import { likePost } from 'services/posts/like-post';
import { unlikePost } from 'services/posts/unlike-post';

import { PostData } from 'types/services/posts';

import Comments from 'components/comments';
import IconButton from 'components/icon-button';

import HeartFullIcon from 'assets/svgs/heartFull.svg';
import HeartIcon from 'assets/svgs/heart.svg';
import MessageIcon from 'assets/svgs/message.svg';
import RepostIcon from 'assets/svgs/repost.svg';
import DollarBtnIcon from 'assets/svgs/dollarBtn.svg';
import BtcBtnIcon from 'assets/svgs/btcBtn.svg';
import SmileIcon from 'assets/svgs/smile.svg';
import ScheduleBtnIcon from 'assets/svgs/scheduleBtn.svg';
import MoneyIcon from 'assets/svgs/money.svg';

import { smileData } from './smile-data';
import { useFeedPosts } from 'services/posts/get-feed-posts';

interface PostControllersData {
  st: string;
  post: PostData;
  isFeed?: boolean;
  handleAddReactionToPost: (value: string) => void;
  handleShare: (value: number) => void;
  toggleFeedLike?: (value: number) => void;
  toggleFeedComents?: (value: number) => void;
}

function PostControllers({
  st,
  post,
  isFeed = false,
  handleAddReactionToPost,
  handleShare,
  toggleFeedLike,
  toggleFeedComents
}: PostControllersData) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedPosts();

  const sheetRef = useRef<BottomSheetModal>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [visibleMenu, setVisibleMenu] = useState<'smile' | 'money' | null>(
    null
  );
  const [isLoadingLikePost, setIsLoadingLikePost] = useState(false);

  // Local state for like to avoid re-render from parent unless post.id changes
  const [isLiked, setIsLiked] = useState(post?.is_liked ?? false);
  const [totalLikes, setTotalLikes] = useState(post?.total_likes ?? 0);

  useEffect(() => {
    setIsLiked(post?.is_liked ?? false);
    setTotalLikes(post?.total_likes ?? 0);
  }, [post?.id, post?.is_liked, post?.total_likes]);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    setIsSheetOpen(true);
  }, []);

  function handleCLickMenu(value: 'money' | 'smile') {
    if (visibleMenu === value) {
      setVisibleMenu(null);
    } else {
      setVisibleMenu(value);
    }
  }

  function handleClickReaction(smile: string) {
    handleAddReactionToPost(smile);
    setVisibleMenu(null);
    refetch();
  }

  async function handleLike() {
    if (isLoadingLikePost) return; // avoid double tap
    setIsLoadingLikePost(true);

    try {
      if (isLiked) {
        await unlikePost(post?.id);
        setIsLiked(false);
        setTotalLikes(prev => Math.max(0, prev - 1));
      } else {
        await likePost(post?.id);
        setIsLiked(true);
        setTotalLikes(prev => prev + 1);
      }
      toggleFeedLike && toggleFeedLike(post?.id);
    } catch (e) {
      console.log('Error like post: ' + e);
    } finally {
      setIsLoadingLikePost(false);
      // Optionally refetch to sync from backend
      // refetch();
    }
  }

  
  console.log('Liked_Funnctionnn', post?.is_liked);

  return (
    <View className={`flex flex-row justify-between items-center mx-3 ${st}`}>
      <View className='flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl'>
        <TouchableOpacity
          className='flex flex-row items-center'
          onPress={handleLike}
          disabled={isLoadingLikePost}
          accessibilityLabel={isLiked ? 'Unlike post' : 'Like post'}
        >
          {isLiked ? <HeartFullIcon /> : <HeartIcon />}
          <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
            {totalLikes}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='flex flex-row items-center ml-3'
          onPress={handleOpenSheet}>
          <MessageIcon color='white' />
          <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
            {post?.total_comments}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className='flex flex-row items-center ml-3'
          onPress={() => handleShare(post?.id)}>
          <RepostIcon />
          <Text className='font-inter text-sm font-normal text-lm-primary ml-2'>
            {post?.total_reposts}
          </Text>
        </TouchableOpacity>
      </View>
      <View className='relative'>
        {visibleMenu === 'smile' && (
          <View
            className='flex-row items-center flex-wrap overflow-hidden w-[200px] bottom-[48px] right-[0px] border border-gray-2 rounded-lg px-3 py-4 bg-dm-primary justify-between'
            style={{
              position: 'absolute'
            }}>
            {smileData.map((item, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleClickReaction(item)}>
                <Text className='font-inter text-[22px] font-normal text-lm-primary'>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <IconButton
          className={`border border-transparent ${
            visibleMenu === 'smile'
              ? 'px-3 border-red-1 rounded-xl h-[41px]'
              : 'px-3 bg-gray-7 rounded-xl h-[41px]'
          }`}
          onPress={() => handleCLickMenu('smile')}>
          <SmileIcon color='white' />
        </IconButton>
      </View>
      {/* {isFeed && (
        <View className='relative'>
          {visibleMenu === 'money' && (
            <View
              className=' w-[144px] h-auto bg-dm-primary bottom-[48px] right-0 border border-gray-2 rounded-lg px-3 py-4'
              style={{
                position: 'absolute'
              }}>
              <TouchableOpacity className='flex-row items-center mb-3'>
                <DollarBtnIcon color='rgba(255, 199, 0, 1)' />
                <Text className='font-inter text-xs font-light text-lm-primary ml-2'>
                  Money
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className='flex-row items-center mb-3'>
                <BtcBtnIcon />
                <Text className='font-inter text-xs font-light text-lm-primary ml-2'>
                  Crypto
                </Text>
              </TouchableOpacity>
              <TouchableOpacity className='flex-row items-center'>
                <ScheduleBtnIcon />
                <Text className='font-inter text-xs font-light text-lm-primary ml-2'>
                  Stocks
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <IconButton
            className={`border border-transparent ${
              visibleMenu === 'money'
                ? 'px-3 border-red-1 rounded-xl h-[41px]'
                : 'px-3 bg-gray-7 rounded-xl h-[41px]'
            }`}
            onPress={() => handleCLickMenu('money')}>
            <MoneyIcon color='white' />
          </IconButton>
        </View>
      )} */}
      {/* {!isFeed && (
        <View className='flex flex-row items-center h-[41px] px-3 bg-gray-7 rounded-xl'>
          <TouchableOpacity>
            <DollarBtnIcon color='rgba(255, 199, 0, 1)' />
          </TouchableOpacity>
          <View className='w-[1px] h-6 bg-blue-2 mx-3' />
          <TouchableOpacity>
            <BtcBtnIcon />
          </TouchableOpacity>
          <View className='w-[1px] h-6 bg-blue-2 mx-3' />
          <TouchableOpacity>
            <ScheduleBtnIcon />
          </TouchableOpacity>
        </View>
      )} */}
      <Comments
        sheetRef={sheetRef}
        postId={post?.id}
        isSheetOpen={isSheetOpen}
        allowComments={post.allow_comments}
        toggleFeedComents={toggleFeedComents}
      />
    </View>
  );
}

export default PostControllers;
