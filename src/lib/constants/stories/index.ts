import { Source } from 'react-native-fast-image';

export type Story = {
  id: number;
  source: Source;
  count: number;
}

export const STORIES: Story[] = [
  {
    id: 0,
    count: 1,
    source: require('../../../../assets/images/story1.png'),
  },
  {
    id: 1,
    count: 1,
    source: require('../../../../assets/images/story2.png'),
  },
  {
    id: 2,
    count: 1,
    source: require('../../../../assets/images/story3.png'),
  },
];
