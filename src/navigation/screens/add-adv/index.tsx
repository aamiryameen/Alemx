import DescriptionPost from 'components/description-post';
import ScreenHeader from 'components/screen-header';
import { ScrollView, Text } from 'react-native';
import { useForm } from 'react-hook-form';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MediaFile, PostFileData } from 'navigation/screens/add-post';
import { LocationDataResponse } from 'services/location';
import { zodResolver } from '@hookform/resolvers/zod';
import { advSchema } from 'lib/validations/adv-data';

export type AdvData = {
  name: string;
  descr: string;
  hastags: string[];
  media: MediaFile[];
  totalCost: number;
  targetAction: string;
  repeatForUser: string;
  gender: string;
  location: LocationDataResponse | null;
  minAge: number;
  maxAge: number;
  interests: string[];
  placeToPublish: string;
  uniqueUsers: number;
  file: PostFileData[];
};

function AddAdvScreen() {
  const { setValue, watch } = useForm<AdvData>({
    resolver: zodResolver(advSchema)
  });

  const handleChangeDescr = (descr: string) => {
    setValue('descr', descr);
  };

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <ScreenHeader title='Create campaign' />
      <ScrollView>
        <DescriptionPost
          value={watch('descr')}
          handleChange={handleChangeDescr}
          st=''
          isFree
        />
      </ScrollView>
    </SafeAreaView>
  );
}

export default AddAdvScreen;
