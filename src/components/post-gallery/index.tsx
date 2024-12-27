import {MediaFile} from 'navigation/screens/add-post';
import React from 'react';
import {Dimensions, Image, View} from 'react-native';
// @ts-ignore
import Carousel from 'react-native-snap-carousel';

const PostGallery = ({
  freeMedia,
  paidMedia,
}: {
  freeMedia: MediaFile[];
  paidMedia: MediaFile[];
}) => {
  const {width} = Dimensions.get('window');
  const itemWidth = width * 0.9;

  const combinedMedia = [...freeMedia, ...paidMedia];

  const renderItem = ({item}: {item: MediaFile}) => (
    <View className="justify-center items-center mx-[9px]">
      <Image
        source={{uri: item.uri}}
        className="w-full h-[324px] rounded-3xl"
      />
    </View>
  );

  return (
    <View className="flex-1">
      {/* <Carousel
        data={combinedMedia}
        renderItem={renderItem}
        sliderWidth={width}
        itemWidth={itemWidth}
        inactiveSlideScale={1}
        inactiveSlideOpacity={1}
        enableSnap={true}
      /> */}
    </View>
  );
};

export default PostGallery;
