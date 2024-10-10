// import React from 'react';
// import { View } from 'react-native';

// import useSoon from 'hooks/useSoon';
// import Avatar from 'components/avatar';
// import useToggle from 'hooks/useToggle';
// import IconButton from 'components/icon-button';
// import FollowButton from 'components/follow-button';
// import Caption from 'components/typography/caption';
// import AvailableSoon from 'components/available-soon';
// import TextPrimary from 'components/typography/text-primary';
// import DotsIcon from 'assets/svgs/dots-horizontal.svg';


// function PostHeader() {
//   const [showSoonMessage, showAlert] = useSoon();
//   const [isFollowing] = useToggle(false);

//   return (
//     <View className='flex-row items-center'>
//       <Avatar
//         className='w-[42px] h-[42px]'
//         source={{ uri: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXZhdGFyc3xlbnwwfHwwfHx8MA%3D%3D' }}
//       />
//       <View className='ml-3 flex-1'>
//         <TextPrimary>
//           Esther Howard
//         </TextPrimary>
//         <Caption>
//           1 hr ago
//         </Caption>
//       </View>
//       <View className='flex-row items-center'>
//         <FollowButton
//           isFollowing={isFollowing}
//           onPress={showAlert}
//         />
//         <IconButton className='ml-3' onPress={showAlert}>
//           <DotsIcon width={26} height={26} />
//         </IconButton>
//       </View>
//       <AvailableSoon
//         show={showSoonMessage}
//         positionFrom={{ top: -40 }}
//         positionTo={{ top: 10 }}
//       />
//     </View>
//   );
// }

// export default PostHeader;
