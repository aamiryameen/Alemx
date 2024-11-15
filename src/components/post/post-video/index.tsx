// import React, {
//   useRef,
//   useMemo,
//   useState,
//   useEffect,
// } from 'react';
// import { View, Pressable, StatusBar } from 'react-native';
// import { ReactVideoProps, VideoRef } from 'react-native-video';
// import Orientation, { OrientationType } from 'react-native-orientation-locker'

// import IconButton from 'components/icon-button';
// import StyledVideo from 'components/styled/video';
// import VideoProgressBar from 'components/video-progress-bar';
// import PlayIcon from 'assets/svgs/video-play.svg';
// import PauseIcon from 'assets/svgs/video-pause.svg';
// import VolumeIcon from 'assets/svgs/volume.svg';
// import VolumeMutedIcon from 'assets/svgs/volume-muted.svg';
// import ForwardIcon from 'assets/svgs/video-forward.svg';
// import BackwardIcon from 'assets/svgs/video-backward.svg';


// interface Props extends ReactVideoProps {
//   uri: string;
//   inView?: boolean;
// }

// function PostVideo({ uri, inView }: Props) {
//   const [muted, setMuted] = useState(true);
//   const [paused, setPaused] = useState(true);
//   const [showControls, setShowControls] = useState(false);
//   const [fullscreen, setFullscreen] = useState(false);

//   const [duration, setDuration] = useState(0);
//   const [currentTime, setCurrentTime] = useState(0);

//   const lastTapTimeRef = useRef(null);
//   const videoRef = useRef<VideoRef>(null);

//   const SoundIcon = useMemo(() => muted ? VolumeMutedIcon : VolumeIcon, [muted]);
//   const PlayControlIcon = useMemo(() => paused ? PlayIcon : PauseIcon, [paused]);

//   function onError() {
//     console.log('error happened');
//   }

//   const handleTap = () => {
//     const now = new Date().getTime();
//     const DOUBLE_TAP_DELAY = 300;

//     if (now - lastTapTimeRef.current! < DOUBLE_TAP_DELAY) {
//       handleFullscreen();
//     } else {
//       handleVideoPress();
//     }

//     // @ts-ignore
//     lastTapTimeRef.current = now;
//   };

//   function handlePlayPause() {
//     if (paused) {
//       setPaused(false);
//       return;
//     }

//     setPaused(true);
//   }

//   function toggleMuted() {
//     setMuted(prev => !prev);
//   }

//   function onLoadEnd(data: any) {
//     setDuration(data.duration);
//     setCurrentTime(data.currentTime);
//   }

//   function onProgress(data: any) {
//     setCurrentTime(data.currentTime);
//   }

//   function onSeek(data: any) {
//     videoRef?.current?.seek(data.seekTime);
//     setCurrentTime(data.seekTime);
//   }

//   function handleOnEnd() {
//     setPaused(true);
//     videoRef?.current?.seek(0);
//   }

//   function handleVideoPress() {
//     setShowControls(prev => !prev);
//   }

//   function skipBackward() {
//     const newTime = currentTime > 5 ? currentTime - 5 : 0;

//     videoRef?.current?.seek(newTime);
//     setCurrentTime(newTime);
//   }

//   function skipForward() {
//     const newTime = currentTime + 5 > duration ? duration : currentTime + 5;

//     videoRef?.current?.seek(newTime);
//     setCurrentTime(newTime);
//   }

//   function handleFullscreen() {
//     if (fullscreen) {
//       Orientation.unlockAllOrientations();
//     } else {
//       Orientation.lockToLandscapeLeft()
//     }
//   };

//   function handleOrientation(orientation: OrientationType) {
//     if (orientation === 'LANDSCAPE-LEFT' || orientation === 'LANDSCAPE-RIGHT') {
//       setFullscreen(true);
//       StatusBar.setHidden(true);
//     } else {
//       setFullscreen(false);
//       StatusBar.setHidden(false);
//     }
//   }

//   useEffect(() => {
//     Orientation.addOrientationListener(handleOrientation);

//     return () => {
//       Orientation.removeOrientationListener(handleOrientation);
//     };
//   }, [fullscreen]);

//   useEffect(() => {
//     if (inView) {
//       setPaused(false);
//     }

//     if (!inView && !paused) {
//       setPaused(true);
//     }
//   }, [inView]);

//   return (
//     <View
//       className={
//       `mt-4 rounded-xl overflow-hidden`
//       }
//     >
//       <View className={`w-full h-[364px] relative bg-dm-secondary`}>
//         <StyledVideo
//           source={{ uri }}
//           ref={videoRef}
//           paused={paused}
//           muted={muted}
//           controls={false}
//           resizeMode='contain'
//           onEnd={handleOnEnd}
//           onError={onError}
//           onLoad={onLoadEnd}
//           onProgress={onProgress}
//           className='w-full h-full'
//         />
//         <Pressable
//           onPress={handleTap}
//           className={`absolute top-0 bottom-0 left-0 right-0 ${showControls && 'bg-[#000000c4]'}`}
//         >
//           <IconButton
//             onPress={toggleMuted}
//             className='absolute top-5 right-5'
//           >
//             <SoundIcon
//               width={18}
//               height={18}
//             />
//           </IconButton>
//           {showControls && (
//             <IconButton
//               onPress={handlePlayPause}
//               className='absolute self-center top-[162px]'
//             >
//               <PlayControlIcon
//                 width={36}
//                 height={36}
//               />
//             </IconButton>
//           )}
//           {showControls && (
//             <View className='flex-row w-full h-full'>
//               <View className='w-1/2 justify-center items-center'>
//                 <IconButton onPress={skipBackward}>
//                   <BackwardIcon />
//                 </IconButton>
//               </View>
//               <View className='w-1/2 justify-center items-center'>
//                 <IconButton onPress={skipForward}>
//                   <ForwardIcon />
//                 </IconButton>
//               </View>
//             </View>
//           )}
//         </Pressable>
//         {showControls && (
//           <VideoProgressBar
//             currentTime={currentTime}
//             duration={duration > 0 ? duration : 0}
//             onSlideStart={handlePlayPause}
//             onSlideComplete={handlePlayPause}
//             onSlideCapture={onSeek}
//           />
//         )}
//       </View>
//     </View>
//   );
// }

// export default PostVideo;
