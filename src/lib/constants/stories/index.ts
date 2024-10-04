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
    source: require('assets/images/story-4.webp'),
  },
  {
    id: 1,
    count: 1,
    source: require('assets/images/story-5.webp'),
  },
  {
    id: 2,
    count: 1,
    source: require('assets/images/story-6.webp'),
  },
];
