import { MediaFile } from 'navigation/screens/add-post';
import React from 'react';
import {
  View,
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import SuccessIcon from 'assets/svgs/success.svg';
import Video from 'react-native-video';

const GalleryViewer = ({
  media,
  st,
  handle,
  activePhoto,
}: {
  media: MediaFile[];
  st: string;
  handle: (value: MediaFile) => void;
  activePhoto: MediaFile | null;
}) => {
  const isVideo = (item: MediaFile) => {
    const isVideoMimeType = item.type ? item.type.startsWith('video') : false;

    const isVideoExtension = item.uri
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.uri.endsWith(ext),
        )
      : false;

    return isVideoMimeType || isVideoExtension;
  };

  return (
    <View className={`mx-4 ${st}`}>
      <Text className="text-sm font-inter font-normal text-gray-5 mb-2">
        Media
      </Text>
      {media.length > 0 && (
        <View className="flex flex-wrap flex-row mt-2">
          {media.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="w-1/3 h-[112px] p-1 relative"
              onPress={() => !isVideo(item) && handle(item)}
              disabled={isVideo(item)}>
              {isVideo(item) ? (
                <Video
                  source={{ uri: item.uri }}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                  resizeMode="cover"
                  repeat
                  controls={false}
                  className="rounded overflow-hidden"
                  volume={0}
                />
              ) : (
                <Image
                  source={{ uri: item.uri }}
                  className="w-full h-full object-cover rounded"
                />
              )}
              {!isVideo(item) && (
                <>
                  {activePhoto?.id === item?.id ? (
                    <View className="absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary">
                      <SuccessIcon />
                    </View>
                  ) : (
                    <View className="absolute w-6 h-6 rounded-full top-2 right-2 border border-lm-primary"></View>
                  )}
                </>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

export default GalleryViewer;
