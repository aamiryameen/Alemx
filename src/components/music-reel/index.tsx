import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  Platform
} from 'react-native';
import RNFS from 'react-native-fs';
import SearchReels from 'components/search-reels';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import FastImage from 'react-native-fast-image';
import { fetchMusicData, JamendoTrack } from 'services/music/search-music';
import { FlashList } from '@shopify/flash-list';
import UserAvatar from 'components/avatar/user';
import ScreenHeader from 'components/screen-header';
import IconButton from 'components/icon-button';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';
import TextPrimary from 'components/typography/text-primary';
import CloseIcon from 'assets/svgs/close-reel.svg';

interface PickSmileReelProps {
  setPreviewStep: (step: number) => void;
  setReel: (reel: any) => void;
}

function MusicReel({ setPreviewStep, setReel }: PickSmileReelProps) {
  const [searchValue, setSearchValue] = useState('');
  const [music, setMusic] = useState<JamendoTrack[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [downloadingMusic, setDownloadingMusic] = useState<{
    track: JamendoTrack | null;
    progress: number;
    isDownloading: boolean;
  }>({
    track: null,
    progress: 0,
    isDownloading: false
  });
  const [downloadJobId, setDownloadJobId] = useState<number | null>(null);

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  function formatDuration(seconds: number) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }

  const loadMoreMusic = useCallback(
    async (isNewSearch: boolean = false) => {
      if (isLoading || (!hasMore && !isNewSearch)) return;

      setIsLoading(true);
      try {
        const currentOffset = isNewSearch ? 0 : offset;
        const { data, nextPage } = await fetchMusicData(
          searchValue,
          20,
          currentOffset
        );

        const filteredResults = data.results.slice(1);

        if (isNewSearch) {
          setMusic(filteredResults);
        } else {
          setMusic(prev => [...prev, ...filteredResults]);
        }

        setOffset(currentOffset + data.results.length);
        setHasMore(!!nextPage);
      } catch (e) {
        console.log('Error fetch music: ' + e);
      } finally {
        setIsLoading(false);
      }
    },
    [searchValue, offset, isLoading, hasMore]
  );

  const handleEndReached = useCallback(() => {
    if (!isLoading && hasMore) {
      loadMoreMusic();
    }
  }, [isLoading, hasMore, loadMoreMusic]);

  const cancelDownload = useCallback(async () => {
    console.log('Cancel button pressed, jobId:', downloadJobId);
    if (downloadJobId !== null) {
      try {
        console.log('Attempting to stop download...');
        await RNFS.stopDownload(downloadJobId);
        console.log('Download stopped successfully');
      } catch (error) {
        console.error('Error cancelling download:', error);
      } finally {
        setDownloadJobId(null);
        setDownloadingMusic({
          track: null,
          progress: 0,
          isDownloading: false
        });
      }
    }
  }, [downloadJobId]);

  async function handlePickMusic(music: JamendoTrack) {
    try {
      setDownloadingMusic({
        track: music,
        progress: 0,
        isDownloading: true
      });

      const fileName = `${music.id}_${music.name.replace(
        /[^a-z0-9]/gi,
        '_'
      )}.mp3`;

      const fileUri = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      const downloadDest = `${RNFS.DocumentDirectoryPath}/${fileName}`;

      const downloadResult = await RNFS.downloadFile({
        fromUrl: music.audiodownload,
        toFile: downloadDest,
        background: true,
        begin: res => {
          console.log('Download started:', res);
          setDownloadJobId(res.jobId);
        },
        progress: res => {
          const progress = res.bytesWritten / res.contentLength;
          console.log('Download progress:', progress);
          setDownloadingMusic(prev => ({
            ...prev,
            progress
          }));
        }
      }).promise;

      if (downloadResult.statusCode === 200) {
        const fileInfo = await RNFS.stat(downloadDest);

        if (fileInfo.isFile()) {
          setReel((prev: any) => ({
            ...prev,
            music: {
              id: music.id,
              fileAlbumImage: music.album_image,
              fileSize: fileInfo.size,
              fileName: fileName,
              type: 'audio/mpeg',
              uri: downloadDest,
              height: 0,
              width: 0,
              waveform: music.waveform,
              duration: music.duration,
              volume: 1,
              startTime: null,
              endTime: null
            }
          }));

          setPreviewStep(1);
        }
      }
    } catch (error) {
      console.error('Error downloading music:', error);
    } finally {
      setDownloadJobId(null);
      setDownloadingMusic({
        track: null,
        progress: 0,
        isDownloading: false
      });
    }
  }

  useEffect(() => {
    setOffset(0);
    setHasMore(true);
    loadMoreMusic(true);
  }, [searchValue]);

  return (
    <View className='w-full h-full'>
      <View className='flex-row items-center bg-primary-bg p-4'>
        <IconButton onPress={() => setPreviewStep(1)}>
          <ArrowIcon />
        </IconButton>
        <TextPrimary
          className='flex-1 text-xl font-int-regular ml-3 bottom-[1px]'
          numberOfLines={1}
          ellipsizeMode='tail'>
          Music
        </TextPrimary>
      </View>
      <View className='mb-[22px] px-4'>
        <SearchReels value={searchValue} handleChange={handleSearch} />
      </View>
      <View className='flex-1 px-4'>
        {downloadingMusic.isDownloading && downloadingMusic.track && (
          <View className='absolute bottom-4 left-0 right-0 z-10 px-[56px]'>
            <View className='py-[6px] pl-[6px] pr-4 rounded-3xl bg-lm-primary flex-row items-center justify-between'>
              <View className='flex-row items-center'>
                <FastImage
                  className='w-[40px] h-[40px] object-cover rounded-full mr-2'
                  source={{
                    uri: downloadingMusic.track?.album_image,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <Text className='font-inter font-medium text-[15px] text-black-9 ml-2'>
                  Add Song {Math.round(downloadingMusic.progress * 100)}%
                </Text>
              </View>
              <TouchableOpacity
                onPress={cancelDownload}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <CloseIcon />
              </TouchableOpacity>
            </View>
          </View>
        )}
        <FlashList
          data={music}
          estimatedItemSize={200}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          extraData={[searchValue, isLoading]}
          renderItem={({ item }) => (
            <TouchableOpacity
              className='flex-row items-center my-[10px]'
              onPress={() => handlePickMusic(item)}>
              <FastImage
                className='w-[50px] h-[50px] object-cover rounded mr-2'
                source={{
                  uri: item.album_image,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
              <View>
                <Text className='font-inter font-normal text-[16px] text-lm-primary'>
                  {item.name}
                </Text>
                <Text className='font-inter font-normal text-[14px] text-gray-21'>
                  {item.artist_name} • {formatDuration(item.duration)}
                </Text>
              </View>
            </TouchableOpacity>
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            isLoading ? (
              <View className='py-4 items-center'>
                <Text className='text-gray-21'>Loading more...</Text>
              </View>
            ) : null
          }
        />
      </View>
    </View>
  );
}

export default MusicReel;
