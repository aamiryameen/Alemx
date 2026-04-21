import React from 'react';
import {
  Linking,
  Text,
  TouchableOpacity,
  View,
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

interface ShareLinksProps {
  referralLink?: string;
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
  handleAddToMyFeed,
}: ShareLinksProps) => {
  const platforms = [
    {
      name: 'Whatsapp',
      icon: <WhatsApp />,
      url: `https://wa.me/?text=${encodeURIComponent(referralLink || '')}`,
    },
    {
      name: 'Facebook',
      icon: <Facebook />,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        referralLink || '',
      )}`,
    },
    {
      name: 'Instagram',
      icon: <Instagram />,
      url: `https://www.instagram.com/direct/new/?text=${encodeURIComponent(
        referralLink || '',
      )}`,
    },
    {
      name: 'Discord',
      icon: <Discord />,
      url: `https://discord.com/channels/@me?message=${encodeURIComponent(
        referralLink || '',
      )}`,
    },
    {
      name: 'Viber',
      icon: <Viber />,
      url: `https://invite.viber.com/?text=${encodeURIComponent(
        referralLink || '',
      )}`,
    },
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
        url: referralLink,
      };
      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  }

  function renderButtons() {
    return (
      <View className="flex-row items-center">
        {isPost && isFeed && (
          <TouchableOpacity
            className="flex flex-col mr-5"
            onPress={handleAddToMyFeed}
          >
            <FeedIcon />
            <Text className="text-[10px] text-white text-center mt-2 max-w-[60px]">
              My feed
            </Text>
          </TouchableOpacity>
        )}
        {isPost && (
          <TouchableOpacity
            className="flex flex-col mr-5"
            onPress={shareMoreLink}
          >
            <SharePostIcon />
            <Text className="text-[10px] text-white text-center mt-2 max-w-[60px]">
              Shares
            </Text>
          </TouchableOpacity>
        )}
        {!isPost && (
          <TouchableOpacity
            onPress={handleCopy}
            className="flex flex-col mr-5"
          >
            <LinkIcon />
            <Text className="text-[10px] text-white text-center mt-2 max-w-[60px]">
              Copy profile link
            </Text>
          </TouchableOpacity>
        )}
        {platforms.map((item, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => openLink(item.url)}
            className="flex flex-col mr-5"
          >
            {item.icon}
            <Text className="text-[10px] text-white text-center mt-2 max-w-[60px]">
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
        {!isPost && (
          <TouchableOpacity
            onPress={shareMoreLink}
            className="flex flex-col mr-5"
          >
            <More />
            <Text className="text-[10px] text-white text-center mt-2 max-w-[60px]">
              More
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ flexGrow: 1 }}>
      <Text className="text-base font-normal text-lm-primary mb-3">
        {title}
      </Text>
      <BottomSheetScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        nestedScrollEnabled={false}
        keyboardShouldPersistTaps="handled"
        removeClippedSubviews={true}
        scrollsToTop={false}
        directionalLockEnabled={true}
        contentContainerStyle={{ paddingRight: 20 }}
        style={{ flexGrow: 0 }}
      >
        {renderButtons()}
      </BottomSheetScrollView>
    </View>
  );
};

export default ShareLinks;
