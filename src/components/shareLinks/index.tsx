import React from 'react';
import {Linking, Text, TouchableOpacity, View} from 'react-native';
import {BottomSheetScrollView} from '@gorhom/bottom-sheet';
import {showErrorToast} from 'lib/utils/toast';
import Clipboard from '@react-native-clipboard/clipboard';
import Share from 'react-native-share';

import LinkIcon from 'assets/svgs/share/link.svg';
import WhatsApp from 'assets/svgs/share/whatsApp.svg';
import Facebook from 'assets/svgs/share/facebook.svg';
import Instagram from 'assets/svgs/share/instagram.svg';
import Discord from 'assets/svgs/share/discord.svg';
import Viber from 'assets/svgs/share/viber.svg';
import More from 'assets/svgs/share/more.svg';

const ShareLinks = ({
  referralLink,
  title,
  gap,
  gapInside,
}: {
  referralLink: string | undefined;
  title: string;
  gap: number;
  gapInside: number;
}) => {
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

  const handleCopy = () => {
    if (!referralLink) {
      showErrorToast('Referral link is missing!');
      return;
    }

    Clipboard.setString(referralLink);
  };

  const openLink = (url: string) => {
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
  };

  const shareMoreLink = async () => {
    try {
      const shareOptions = {
        title: 'Share profile',
        url: referralLink,
      };

      await Share.open(shareOptions);
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  return (
    <>
      <Text
        className={`text-base font-normal leading-[19.36px] text-lm-primary mt-[${gap}px]`}>
        {title}
      </Text>
      <BottomSheetScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          flexDirection: 'row',
          gap: 20,
          marginTop: gapInside,
        }}>
        <TouchableOpacity onPress={handleCopy} className="flex flex-col">
          <LinkIcon />
          <Text className="text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2">
            Copy profile link
          </Text>
        </TouchableOpacity>
        {platforms.map((item, index) => (
          <TouchableOpacity
            onPress={() => openLink(item.url)}
            key={index}
            className="flex flex-col">
            {item.icon}
            <Text className="text-[10px] font-normal leading-[12px] text-lm-primary text-center mt-2">
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity onPress={shareMoreLink} className="flex flex-col">
          <More />
          <Text className="text-[10px] font-normal leading-[12px] break-words max-w-[50px] text-lm-primary text-center mt-2">
            More
          </Text>
        </TouchableOpacity>
      </BottomSheetScrollView>
    </>
  );
};

export default ShareLinks;
