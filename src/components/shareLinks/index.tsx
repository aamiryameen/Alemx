import React from 'react';

import {
  Linking,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';

import LinkIcon from 'assets/svgs/link.svg';
import WhatsApp from 'assets/svgs/whatsApp.svg';
import Facebook from 'assets/svgs/facebook.svg';
import Instagram from 'assets/svgs/instagram.svg';
import Discord from 'assets/svgs/discord.svg';
import Viber from 'assets/svgs/viber.svg';
import More from 'assets/svgs/more.svg';
import FeedIcon from 'assets/svgs/feed.svg';
import SharePostIcon from 'assets/svgs/share-post.svg';
import { IS_IOS } from 'lib/constants/platform';

interface ShareLinksProps {
  referralLink: string | undefined;
  title?: string;
  handleCloseSheet: () => void;
  isPost?: boolean;
  isFeed?: boolean;
  handleAddToMyFeed?: () => void;
}

const ShareLinks = ({
  referralLink,
  title,
  handleCloseSheet,
  isPost = false,
  isFeed = false,
  handleAddToMyFeed
}: ShareLinksProps) => {
  const platforms = [
    {
      name: 'Whatsapp',
      icon: <WhatsApp />,
      url: `https://wa.me/?text=${encodeURIComponent(referralLink || '')}`
    },
    {
      name: 'Facebook',
      icon: <Facebook />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        referralLink || ''
      )}`
    },
    {
      name: 'Instagram',
      icon: <Instagram />,
      url: `https://www.instagram.com/direct/new/?text=${encodeURIComponent(
        referralLink || ''
      )}`
    },
    {
      name: 'Discord',
      icon: <Discord />,
      url: `https://discord.com/channels/@me?message=${encodeURIComponent(
        referralLink || ''
      )}`
    },
    {
      name: 'Viber',
      icon: <Viber />,
      url: `https://invite.viber.com/?text=${encodeURIComponent(
        referralLink || ''
      )}`
    }
  ];

  function handleCopy() {
    if (!referralLink) {
      showErrorToast('Referral link is missing!');
      return;
    }

    Clipboard.setString(referralLink);
    handleCloseSheet();
    showSuccessToast('Referral link has been successfully copied');
  }

  function openLink(url: string) {
    if (!referralLink) {
      showErrorToast('Referral link is missing!');
      return;
    }

    try {
      Linking.openURL(url);
      Clipboard.setString(referralLink);
    } catch (error) {
      console.error('Error opening link:', error);
      showErrorToast('Failed to open link. Please try again.');
    }
  }

  async function shareMoreLink() {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: referralLink
      };

      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  function renderButtons() {
    return (
      <View className='flex-row flex-1 gap-[20px]'>
        {isPost && isFeed && (
          <TouchableOpacity
            className='flex flex-col'
            onPress={handleAddToMyFeed}>
            <FeedIcon />
            <Text className='text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2'>
              My feed
            </Text>
          </TouchableOpacity>
        )}
        {isPost && (
          <TouchableOpacity className='flex flex-col' onPress={shareMoreLink}>
            <SharePostIcon />
            <Text className='text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2'>
              Shares
            </Text>
          </TouchableOpacity>
        )}
        {!isPost && (
          <TouchableOpacity onPress={handleCopy} className='flex flex-col'>
            <LinkIcon />
            <Text className='text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2'>
              Copy profile link
            </Text>
          </TouchableOpacity>
        )}
        {platforms.map((item, index) => (
          <TouchableOpacity
            onPress={() => openLink(item.url)}
            key={index}
            className='flex flex-col'>
            {item.icon}
            <Text className='text-[10px] font-normal leading-[12px] text-lm-primary text-center mt-2'>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
        {!isPost && (
          <TouchableOpacity onPress={shareMoreLink} className='flex flex-col'>
            <More />
            <Text className='text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2'>
              More
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View className='flex-1'>
      <Text className='text-base font-normal leading-[19.36px] text-lm-primary mb-3'>
        {title}
      </Text>

      {IS_IOS ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {renderButtons()}
        </ScrollView>
      ) : (
        <BottomSheetScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}>
          {renderButtons()}
        </BottomSheetScrollView>
      )}
    </View>
  );
};

export default ShareLinks;
