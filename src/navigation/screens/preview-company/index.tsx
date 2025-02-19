import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from 'components/screen-header';
import FastImage from 'react-native-fast-image';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import PieChartComponent from 'components/pie-chart';
import NoticeModal from 'components/NoticeModal';
import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';

function PreviewCompanyScreen() {
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const tempData = {
    name: 'Campaign 1',
    img: 'https://s3-alpha-sig.figma.com/img/b80c/b5e7/86d15a0776c364b271109a02058861e4?Expires=1740960000&Key-Pair-Id=APKAQ4GOSFWCW27IBOMQ&Signature=cdEo7GQyHRgQ2nGnqBAJzDG9NZuolJH-FxVhl6w~F9D6~03buw2Ugnqa1hiuSfOBNDC4AWNjJ~PRuww22TteqkQKRtEnD0COCNh1E-QqtAVOlRzyuKbugESeliGsKVF58zH6l5rZlzWMOMsBLrLyOR6CTeS4QeYjofxxmaKNgE6Jd78fmua-Tsna6GdyFMZGhJP3NERqi8weOH~CKHVGu~3CIVp1zxNrBA5fUgWW9qSljx~esjoNarxZYLmYfZIplPCgAP7jFls7e3Y4rHKbx42ypreDNp3BEFVSxfsCl9oAjqjIzXDKmzy9o3cNDtB19YyUkD0Ec0oZBfH39sU0Yw__',
    descr: 'Pro an invenire urbanitas dissentiet, vim suscipit facilisis ei.',
    uniqueViews: 1500,
    reach: 500,
    interactions: 324,
    percentMale: 42,
    percentFemale: 58,
    userLocations: [
      {
        title: 'Dubai',
        percent: 50
      },
      {
        title: 'Baku',
        percent: 40
      },
      {
        title: 'Thailand',
        percent: 10
      }
    ],
    usersAge: [
      {
        title: '18-24',
        percent: 100
      },
      {
        title: '25-34',
        percent: 30
      },
      {
        title: '35-44',
        percent: 25
      },
      {
        title: '45-54',
        percent: 40
      },
      {
        title: '55-74',
        percent: 50
      },
      {
        title: '75+',
        percent: 1
      }
    ]
  };

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title={tempData?.name} />
      <ScrollView className='flex-1'>
        <FastImage
          className='h-[215px] rounded-2xl mx-4'
          source={{
            uri: tempData.img,
            priority: FastImage.priority.normal
          }}
          resizeMode={FastImage.resizeMode.cover}
        />
        <Text className='font-inter font-normal text-[16px] text-lm-primary mx-4 mt-6'>
          {tempData.descr}
        </Text>
        <View className='flex-row items-center justify-between mx-4 h-[137px] mt-[39px]'>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Completed unique views
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {tempData?.uniqueViews}
            </Text>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              out of 2000
            </Text>
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 mx-2 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Reach
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {tempData?.reach}
            </Text>
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 flex-col justify-between'>
            <Text className='font-inter font-normal text-[14px] text-gray-11'>
              Interactions
            </Text>
            <Text className='font-inter font-semibold text-[32px] text-lm-primary'>
              {tempData?.interactions}
            </Text>
          </View>
        </View>
        <View className='border border-gray-2 rounded-lg bg-dm-primary p-4 mx-4 mt-2'>
          <Text className='text-gray-11 font-inter font-normal text-[14px]'>
            Genders
          </Text>
          <View className='flex-row items-center mr-[74px] mt-[9px]'>
            <Text className='font-inter font-normal text-[11px] text-lm-primary'>
              Male
            </Text>
            <LinearGradient
              colors={['rgba(0, 171, 109, 0)', 'rgba(0, 171, 109, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 24,
                borderRadius: 8,
                marginHorizontal: 10,
                width: `${tempData.percentMale}%`
              }}
            />
            <Text className='font-inter font-bold text-[11px] text-lm-primary'>
              {tempData.percentMale}%
            </Text>
          </View>
          <View className='flex-row items-center mr-[84px] mt-[5px]'>
            <Text className='font-inter font-normal text-[11px] text-lm-primary'>
              Female
            </Text>
            <LinearGradient
              colors={['rgba(193, 27, 23, 0)', 'rgba(193, 27, 23, 1)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                height: 24,
                borderRadius: 8,
                marginHorizontal: 10,
                width: `${tempData.percentFemale}%`
              }}
            />
            <Text className='font-inter font-bold text-[11px] text-lm-primary'>
              {tempData.percentFemale}%
            </Text>
          </View>
        </View>
        <View className='flex-row items-center justify-between mx-4 min-h-[185px] h-auto mt-2'>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 mr-1'>
            <Text className='text-gray-11 font-inter font-normal text-[14px] mb-4'>
              Genders
            </Text>
            <PieChartComponent data={tempData?.userLocations} />
          </View>
          <View className='bg-dm-primary border border-gray-2 rounded-lg h-full flex-1 p-4 ml-1 relative'>
            <Text className='text-gray-11 font-inter font-normal text-[14px]'>
              Age
            </Text>
            <ScrollView
              className='flex-row mt-4'
              horizontal
              showsHorizontalScrollIndicator={false}>
              {tempData?.usersAge.map((item, index) => (
                <View className='relative items-center'>
                  <View className='h-[115px] w-[4px] bg-blue-13 justify-end'>
                    <View
                      style={{ height: (item.percent / 100) * 125 }}
                      className='w-full bg-yellow-3'
                    />
                  </View>
                  <Text className='font-inter text-[11px] text-lm-primary font-normal rotate-[-45deg] mt-3'>
                    {item.title}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
        <TouchableOpacity
          className=' border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-[28px]'
          onPress={() => setIsVisibleNotice(true)}>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            STOP
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className=' border border-red-1 rounded-lg justify-center items-center h-[49px] mx-4 mt-2'
          onPress={() =>
            navigation.navigate('RefundCompany' as any, {
              screen: 'RefundCompanyScreen'
            })
          }>
          <Text className='font-inter text-sm font-semibold text-lm-primary'>
            REQUEST REFUND
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title='You are going to stop your ad campaign. Are you sure?'
        btnText='STOP CAMPAIGN'
        handleBtnClick={() => {}}
        type='bad'
      />
    </SafeAreaView>
  );
}

export default PreviewCompanyScreen;
