import { useCallback, useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View, Platform } from 'react-native';

import RNFS from 'react-native-fs';
import { FlashList } from '@shopify/flash-list';
import TrackPlayer, {
  State,
  usePlaybackState
} from 'react-native-track-player';

import SearchReels from 'components/search-reels';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';

import { fetchMusicData, JamendoTrack } from 'services/music/search-music';

import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';
import CloseIcon from 'assets/svgs/close-reel.svg';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';

import FastImage from 'react-native-fast-image';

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
  const [currentTrack, setCurrentTrack] = useState<JamendoTrack | null>(null);
  const playbackState = usePlaybackState();
  const [isTrackPlaying, setIsTrackPlaying] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [downloadAbortController, setDownloadAbortController] =
    useState<AbortController | null>(null);

  useEffect(() => {
    let isMounted = true;
    let isSetup = false;
    const setup = async () => {
      if (!isSetup) {
        try {
          await TrackPlayer.setupPlayer();
          isSetup = true;
        } catch (setupError) {
          console.error('Error setting up TrackPlayer:', setupError);
          return;
        }
      }
      if (isMounted) {
        setIsPlayerReady(true);
      }
    };
    setup();
    return () => {
      isMounted = false;
      TrackPlayer.reset();
      setIsPlayerReady(false);
    };
  }, []);

  const playTrack = useCallback(
    async (track: JamendoTrack) => {
      if (!isPlayerReady) return;
      try {
        const currentState = await TrackPlayer.getState();

        if (currentTrack?.id === track.id) {
          if (currentState === State.Playing) {
            await TrackPlayer.pause();
            setIsTrackPlaying(false);
          } else {
            await TrackPlayer.play();
            setIsTrackPlaying(true);
          }
          return;
        }
        await TrackPlayer.reset();
        if (!track.audio) {
          console.error('Track audio URL is missing');
          return;
        }

        await TrackPlayer.add({
          id: track.id.toString(),
          url: track.audio,
          title: track.name,
          artist: track.artist_name,
          artwork: track.album_image,
          duration: track.duration
        });
        setCurrentTrack(track);
        try {
          await TrackPlayer.play();
          setIsTrackPlaying(true);
        } catch (playError) {
          console.error('Error playing track:', playError);
          setIsTrackPlaying(false);
        }
      } catch (error) {
        console.error('Error in playTrack:', error);
      }
    },
    [currentTrack, isPlayerReady]
  );

  useEffect(() => {
    if (
      playbackState === (State.Paused as any) ||
      playbackState === (State.Stopped as any)
    ) {
      setIsTrackPlaying(false);
      setCurrentTrack(null);
    } else if (playbackState === (State.Playing as any)) {
      setIsTrackPlaying(true);
    }
  }, [playbackState]);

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
    try {
      if (downloadAbortController) {
        downloadAbortController.abort();
        setDownloadAbortController(null);
      }

      if (downloadJobId !== null) {
        if (Platform.OS === 'android') {
          try {
            await RNFS.stopDownload(downloadJobId);
          } catch (e) {
            console.log('Download stop attempt failed:', e);
          }

          if (downloadingMusic.track) {
            const fileName = `${
              downloadingMusic.track.id
            }_${downloadingMusic.track.name.replace(/[^a-z0-9]/gi, '_')}.mp3`;
            const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

            try {
              const exists = await RNFS.exists(filePath);
              if (exists) {
                await RNFS.unlink(filePath);
              }
            } catch (e) {
              console.log('Error deleting file:', e);
            }
          }
        } else {
          const result = await RNFS.stopDownload(downloadJobId);
        }
      }
    } catch (error) {
      console.error('Main cancellation error:', error);
    } finally {
      setDownloadJobId(null);
      setDownloadingMusic({
        track: null,
        progress: 0,
        isDownloading: false
      });
    }
  }, [downloadJobId, downloadingMusic.track, downloadAbortController]);

  async function handlePickMusic(music: JamendoTrack) {
    try {
      if (downloadJobId !== null || downloadAbortController) {
        await cancelDownload();
      }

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

      try {
        const exists = await RNFS.exists(downloadDest);
        if (exists) {
          await RNFS.unlink(downloadDest);
        }
      } catch (e) {
        console.log('Error checking/deleting existing file:', e);
      }

      const abortController = new AbortController();
      setDownloadAbortController(abortController);

      if (Platform.OS === 'android') {
        try {
          const response = await fetch(music.audiodownload, {
            signal: abortController.signal,
            headers: {
              Accept: '*/*',
              'Accept-Encoding': 'gzip, deflate, br',
              Connection: 'keep-alive'
            }
          });

          if (!response.ok) throw new Error('Network response was not ok');

          const contentLength = response.headers.get('content-length');
          const total = contentLength ? parseInt(contentLength, 10) : 0;

          if (!response.body) {
            const blob = await response.blob();

            const base64Promise = new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                const base64 = reader.result as string;
                const base64Data = base64.split(',')[1];
                resolve(base64Data);
              };
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });

            setDownloadingMusic(prev => ({
              ...prev,
              progress: 0.5
            }));

            try {
              const base64 = await base64Promise;

              setDownloadingMusic(prev => ({
                ...prev,
                progress: 1
              }));

              await RNFS.writeFile(downloadDest, base64, 'base64');
            } catch (error) {
              throw error;
            }
          } else {
            const tempFile = `${downloadDest}.temp`;
            await RNFS.writeFile(tempFile, '', 'utf8');

            let loaded = 0;
            const chunks: Uint8Array[] = [];

            const reader = response.body.getReader();

            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                chunks.push(value);
                loaded += value.length;

                const progress = total ? loaded / total : 0;

                setDownloadingMusic(prev => ({
                  ...prev,
                  progress
                }));
              }

              const totalLength = chunks.reduce(
                (acc, chunk) => acc + chunk.length,
                0
              );
              const combinedChunks = new Uint8Array(totalLength);
              let offset = 0;
              for (const chunk of chunks) {
                combinedChunks.set(chunk, offset);
                offset += chunk.length;
              }

              const base64 = btoa(
                String.fromCharCode.apply(null, Array.from(combinedChunks))
              );

              await RNFS.writeFile(downloadDest, base64, 'base64');
              try {
                await RNFS.unlink(tempFile);
              } catch (e) {
                console.log('Error cleaning up temp file:', e);
              }
            } finally {
              reader.releaseLock();
            }
          }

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
        } catch (error: any) {
          if (error.name === 'AbortError') {
            try {
              const tempFile = `${downloadDest}.temp`;
              const exists = await RNFS.exists(tempFile);
              if (exists) {
                await RNFS.unlink(tempFile);
              }
            } catch (e) {
              console.log('Error cleaning up temp file:', e);
            }
          }
          try {
            const exists = await RNFS.exists(downloadDest);
            if (exists) {
              await RNFS.unlink(downloadDest);
            }
          } catch (e) {
            console.log('Error cleaning up after failed download:', e);
          }
        }
      } else {
        const downloadResult = await RNFS.downloadFile({
          fromUrl: music.audiodownload,
          toFile: downloadDest,
          begin: res => {
            setDownloadJobId(res.jobId);
          },
          progress: res => {
            const progress = res.bytesWritten / res.contentLength;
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
      }
    } catch (error) {
      console.error('Error in handlePickMusic:', error);
    } finally {
      setDownloadJobId(null);
      setDownloadAbortController(null);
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
                onPress={() => {
                  if (Platform.OS === 'android') {
                    setTimeout(() => {
                      cancelDownload();
                    }, 0);
                  } else {
                    cancelDownload();
                  }
                }}
                activeOpacity={0.5}
                hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
                style={{
                  padding: 10,
                  zIndex: 1000
                }}>
                <View
                  style={{ opacity: downloadingMusic.isDownloading ? 1 : 0.5 }}>
                  <CloseIcon />
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}
        <FlashList
          data={music}
          estimatedItemSize={200}
          keyExtractor={item => item.id.toString()}
          showsVerticalScrollIndicator={false}
          extraData={[searchValue, isLoading, currentTrack, isTrackPlaying]}
          renderItem={({ item }) => (
            <View className='flex-row items-center my-[5px]'>
              {/* <TouchableOpacity className='relative w-[50px] h-[50px] mr-2'>
                <FastImage
                  className='w-[50px] h-[50px] object-cover rounded'
                  source={{
                    uri: item.album_image,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <View className='absolute top-0 left-0 w-full h-full bg-black-9 opacity-50 z-10' />
                <View className='absolute top-0 left-0 w-full h-full z-20 justify-center items-center'>
                  <PlayIcon />
                </View>
              </TouchableOpacity> */}
              <TouchableOpacity
                className='relative w-[50px] h-[50px] mr-2'
                onPress={() => playTrack(item)}>
                <FastImage
                  className='w-[50px] h-[50px] object-cover rounded'
                  source={{ uri: item.album_image }}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <View className='absolute top-0 left-0 w-full h-full bg-black-9 opacity-50 z-10' />
                <View className='absolute top-0 left-0 w-full h-full z-20 justify-center items-center'>
                  {currentTrack?.id === item.id && isTrackPlaying ? (
                    <PauseIcon />
                  ) : (
                    <PlayIcon />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className='flex-row items-center my-[10px] flex-1'
                onPress={() => handlePickMusic(item)}>
                <View>
                  <Text className='font-inter font-normal text-[16px] text-lm-primary'>
                    {item.name}
                  </Text>
                  <Text className='font-inter font-normal text-[14px] text-gray-21'>
                    {item.artist_name} • {formatDuration(item.duration)}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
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
