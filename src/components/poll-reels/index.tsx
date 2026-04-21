import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import PointsIcon from 'assets/svgs/points.svg';

type DropDownReelsType = {
  title: string;
  svg?: React.ReactElement;
  onPress: () => void;
  customColor?: string;
};

import CheckIcon from 'assets/svgs/check-red.svg';
import useRefetchFeedReels, {
  fetchPollById,
  usePollVote
} from 'services/reels/get-feed-reels';
import ReelsDropDown from 'components/reels-dropdown';
import ShareIcon from 'assets/svgs/share-reels.svg';
import ClipIcon from 'assets/svgs/clip-reels.svg';
import ReportIcon from 'assets/svgs/report-reels.svg';

interface PollAnswer {
  id: number;
  answer: string;
}

interface Poll {
  id: number;
  question: string;
  answers: PollAnswer[];
  anonymous: boolean;
  multiple_choice: boolean;
  vote_change: boolean;
  end_time: string | null;
  is_answered: boolean;
  total_answers: number;
  answers_percents: number[] | null;
  user_answers: { id: number; answer: string }[] | null;
  status: string;
}

interface PollReelsProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  activeItem: any;
  dataPoll?: any;
  setDataPoll?: (data: any) => void;
  onPollUpdate?: (updatedPoll: any) => void;
  isMyReels?: boolean;
}

function PollReels({
  sheetRef,
  activeItem,
  isMyReels = false,
  setDataPoll: _setDataPoll,
  onPollUpdate
}: PollReelsProps) {
  const [isOpenMenu, setIsOpenMenu] = useState(false);
  const [dataPoll, setDataPoll] = useState<Poll | null>(null);
  const poll = activeItem?.poll;
  const sortTypes: DropDownReelsType[] = [
    {
      title: 'Share',
      svg: <ShareIcon width={20} height={20} />,
      onPress: () => {
        setIsOpenMenu(false);
      }
    },
    {
      title: 'Copy link',
      svg: <ClipIcon width={20} height={20} />,
      onPress: () => {
        setIsOpenMenu(false);
      }
    },
    {
      title: 'Report',
      svg: <ReportIcon width={20} height={20} color='#ff8000' />,
      customColor: 'text-[#ff8000]',
      onPress: () => {
        setIsOpenMenu(false);
      }
    }
  ];

  const { refetch } = useRefetchFeedReels();
  const pollVoteMutation = usePollVote();

  const getPollAnswer = useCallback(
    async (pollId: number) => {
      try {
        const res = await fetchPollById(pollId);
        setDataPoll(res);
        refetch();
      } catch (error) {
        console.log('error', error);
      }
    },
    [refetch]
  );

  useEffect(() => {
    if (activeItem?.poll?.id) {
      getPollAnswer(activeItem.poll.id);
    }
  }, [activeItem?.poll?.id, getPollAnswer]);

  if (!poll) {
    return null;
  }

  const pollAnswers = Array.isArray(poll.answers) ? poll.answers : [];

  if (pollAnswers.length === 0) {
    return null;
  }

  const pollUsers = (() => {
    try {
      if (dataPoll?.answers && Object.keys(dataPoll.answers).length > 0) {
        const users = Object.values(dataPoll.answers).flat();
        return users;
      }

      if (poll.user_answers && poll.user_answers.length > 0) {
        const mockUsers = poll.user_answers.map(
          (answer: any, index: number) => ({
            id: index + 1,
            profile_photo:
              'https://via.placeholder.com/32x32/666666/FFFFFF?text=U'
          })
        );
        return mockUsers;
      }

      return [];
    } catch (error) {
      return [];
    }
  })();

  const handleVote = async (pollId: number, answerId: number) => {
    try {
      await pollVoteMutation.mutateAsync({
        pollId,
        answerId
      });

      const selected = pollAnswers.find((a: PollAnswer) => a.id === answerId);
      onPollUpdate?.({
        id: pollId,
        user_answers: selected
          ? [
              {
                id: answerId,
                answer: selected.answer
              }
            ]
          : [],
        is_answered: true
      });

      refetch();
    } catch (error) {
      console.log('Error poll', error);
    } finally {
      sheetRef?.current?.dismiss();
    }
  };

  const getVotePercentage = (answerId: number) => {
    try {
      if (poll.answers_percents && poll.total_answers > 0) {
        if (
          typeof poll.answers_percents === 'object' &&
          poll.answers_percents !== null
        ) {
          return poll.answers_percents[answerId] || 0;
        }
      }

      if (poll.user_answers && poll.user_answers.length > 0) {
        const totalVotes = poll.total_answers || poll.user_answers.length;
        const answerVotes = poll.user_answers.filter(
          (answer: any) => answer.id === answerId
        ).length;
        return totalVotes > 0 ? (answerVotes / totalVotes) * 100 : 0;
      }

      return 0;
    } catch (error) {
      console.log('Error in getVotePercentage:', error);
      return 0;
    }
  };

  const getVoteCount = (answerId: number) => {
    try {
      const percentage = getVotePercentage(answerId);
      const totalVotes = poll.total_answers || 0;
      return Math.round((percentage / 100) * totalVotes);
    } catch (error) {
      console.log('Error in getVoteCount:', error);
      return 0;
    }
  };

  const isAnswerSelected = (answerId: number) => {
    return (
      poll.user_answers?.some((answer: any) => answer.id === answerId) || false
    );
  };

  return (
    <ActionSheet
      ref={sheetRef}
      height={600}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Poll'>
      <ScrollView className='flex-1'>
        <View className='mt-4 min-h-[500px] p-4 rounded-3xl bg-slate-900 flex-1'>
          <View className='flex-row items-center justify-end mb-4 w-full'>
            <TouchableOpacity
              className='p-2'
              onPress={() => setIsOpenMenu(prev => !prev)}>
              <PointsIcon width={20} height={20} />
            </TouchableOpacity>
          </View>

          <Text className='font-inter font-semibold text-[18px] text-lm-primary mb-6 text-center leading-6'>
            {poll.question}
          </Text>

          <View className='flex-1 gap-4'>
            {pollAnswers.map((answer: PollAnswer) => {
              const percentage = getVotePercentage(answer.id);
              const voteCount = getVoteCount(answer.id);
              const isSelected = isAnswerSelected(answer.id);

              return (
                <TouchableOpacity
                  key={answer.id}
                  className={`relative overflow-hidden rounded-2xl border border-gray-2 bg-dm-primary `}
                  onPress={() => handleVote(poll?.id, answer?.id)}
                  disabled={poll.is_answered || isMyReels}>
                  <View
                    className={`absolute bg-gray-600  h-full z-[-1]`}
                    style={{ width: `${percentage}%` }}
                  />
                  <View className='flex-row items-center justify-between px-4 py-[10px]'>
                    <View className='flex-row items-center gap-2'>
                      <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                        {answer?.answer}
                      </Text>
                      {poll.is_answered && (
                        <View className='w-1 h-1 bg-gray-2 rounded-full' />
                      )}
                      {poll.is_answered && (
                        <Text className='font-inter font-medium text-[14px] text-lm-primary mr-2'>
                          {voteCount}
                        </Text>
                      )}
                    </View>
                    {poll.is_answered && (
                      <View className='flex-row items-center justify-between gap-2'>
                        {!isSelected && <CheckIcon />}
                        <Text className='font-inter font-medium text-[14px] text-lm-primary mr-2'>
                          {percentage.toFixed(1)}%
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View className='mt-6 pt-4 border-t border-gray-2'>
            <View className='flex-row items-center justify-center'>
              {pollUsers.length > 0 ? (
                <>
                  <View
                    className={`flex-row -space-x-2 ${
                      pollUsers.length === 2 ? 'mr-4' : 'mr-6'
                    } relative`}>
                    {pollUsers.slice(0, 3).map((user: any, index: number) => (
                      <Image
                        key={`user-${user.id || index}`}
                        source={{ uri: user.profile_photo }}
                        className={`w-[16px] h-[16px] rounded-full border-2 border-dm-primary ${
                          index === 1 && 'z-2 absolute left-[10px]'
                        }
                        ${index === 2 && 'z-2 absolute left-[20px]'}
        
                        `}
                      />
                    ))}
                  </View>
                  <Text className='font-inter font-normal text-[14px] text-gray-22'>
                    {poll.total_answers} people voted
                  </Text>
                </>
              ) : (
                <Text className='font-inter font-normal text-[14px] text-gray-22'>
                  {poll.total_answers} people voted
                </Text>
              )}
            </View>
          </View>
        </View>
      </ScrollView>
      {isOpenMenu && (
        <View className='absolute w-[264px] top-[120px] right-[46px]'>
          <ReelsDropDown data={sortTypes} blurType='light' />
        </View>
      )}
    </ActionSheet>
  );
}

export default PollReels;
