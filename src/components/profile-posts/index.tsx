import UserAvatar from 'components/avatar/user';
import React, { useState } from 'react';
import {
  Button,
  Dimensions,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { User } from 'types/base/User';
import PointsIcon from 'assets/svgs/points.svg';
import DocumentIcon from 'assets/svgs/document.svg';
import DollarBtnIcon from 'assets/svgs/dollarBtn.svg';

// @ts-ignore
import PostControllers from 'components/post-controllers';

import ReanimatedCarousel from 'react-native-reanimated-carousel';

const ProfilePosts = ({ user }: { user: User | null }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const quantity = 80;
  const [isLike, setIsLike] = useState<boolean>(false);
  const { width } = Dimensions.get('window');
  const itemWidth = width * 0.875;
  const isPaid = true;

  const text =
    'A US district judge has declared Ryder Ripps and his business associate will pay Yuga Labs $1.57 million plus legal fees.';
  const truncatedText =
    text.length > quantity ? text.substring(0, quantity) + '...' : text;

  const combinedMedia = [
    'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
    'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
    'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
  ];

  const renderItem = ({ item }: { item: string }) => (
    <View className="justify-center items-center mx-1">
      <Image
        source={{ uri: item }}
        style={{
          width: itemWidth,
        }}
        className={`h-[236px] rounded-2xl`}
        resizeMode="cover"
      />
    </View>
  );
  const [isModalVisible, setIsModalVisible] = useState(false);

  return (
    <View>
      <View className="py-4 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden">
        <View className="flex flex-row items-center justify-between px-3">
          <View className="flex flex-row items-center">
            <UserAvatar
              category={user?.category as any}
              className="w-11 h-11"
              source={{ uri: user?.profile_photo }}
            />
            <View className="ml-[10px]">
              <Text className="font-inter text-sm font-normal text-txt-dm-primary">
                {user?.username}
              </Text>
              <Text className="font-inter text-xs font-normal text-gray-6 mt-2">
                10 min ago
              </Text>
            </View>
          </View>
          <View className="relative flex flex-row items-center">
            {isPaid && (
              <TouchableOpacity className="mr-4">
                <DollarBtnIcon color="rgba(113, 113, 113, 1)" />
              </TouchableOpacity>
            )}
            <TouchableOpacity>
              <PointsIcon />
            </TouchableOpacity>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          disabled={text.length <= quantity}
          className="mt-5 px-3">
          <Text className="items-center font-inter text-sm font-normal text-txt-dm-primary">
            {isExpanded || text.length <= quantity ? text : truncatedText}
            {text.length > quantity && (
              <Text className="items-center font-inter text-sm font-normal text-blue-4 whitespace-nowrap">
                {isExpanded ? ' Hide Text' : ' Read More'}
              </Text>
            )}
          </Text>
        </TouchableOpacity>
        <View className="flex-1 ml-[-15px] mt-5 relative">
          <ReanimatedCarousel
            data={combinedMedia}
            renderItem={renderItem}
            width={width}
            height={236}
            onSnapToItem={index => setActiveSlide(index)}
            scrollAnimationDuration={250}
          />
          {combinedMedia.length > 1 && (
            <View className="w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] left-[43px] justify-center items-center">
              <Text className="text-sm font-bold text-txt-dm-primary pb-[3px]">
                {activeSlide + 1}/{combinedMedia.length}
              </Text>
            </View>
          )}
        </View>
        <View className="flex flex-row items-center mt-3 ml-4">
          <DocumentIcon />
          <View className="ml-3">
            <Text className="font-inter text-sm font-normal text-txt-dm-primary">
              Tortor Nullam
            </Text>
            <Text className="font-inter text-xs font-normal text-gray-6 mt-1">
              PDF, 574 KB, 01.01.2024
            </Text>
          </View>
        </View>
        <TouchableOpacity
          className="px-4 mt-3"
          onPress={() => setIsModalVisible(true)}>
          <Image
            source={require('assets/images/paidText.png')}
            className="w-full h-[50px]"
          />
          <Image
            source={require('assets/images/paidImage.png')}
            className="w-full h-[236px] rounded-2xl mt-3"
          />
        </TouchableOpacity>
        <PostControllers st="mt-3" />
      </View>
      <Modal
        visible={isModalVisible}
        animationType="none"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setIsModalVisible(false)}>
          <View className="flex-1 justify-center items-center bg-black-1">
            <TouchableWithoutFeedback>
              <View className="bg-blue-1 px-[34px] py-6 rounded-lg w-[262px] h-[232px] border border-blue-2 flex flex-col justify-between">
                <View>
                  <Text className="font-inter text-base font-normal text-center text-lm-primary">
                    To view or download this document you have to pay
                  </Text>
                  <Text className="font-inter text-2xl font-semibold text-center text-lm-primary mt-3">
                    $10.00
                  </Text>
                </View>
                <View className="items-center">
                  <TouchableOpacity className="h-8 w-[164px] bg-red-1 justify-center rounded-lg">
                    <Text className="text-lm-primary text-center font-inter text-sm font-semibold">
                      SEND
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className="h-8 w-[164px] mt-1 justify-center"
                    onPress={() => setIsModalVisible(false)}>
                    <Text className="text-lm-primary font-inter text-sm font-medium text-center">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

export default ProfilePosts;
