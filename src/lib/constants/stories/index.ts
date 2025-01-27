import type { Source } from 'react-native-fast-image';


export type Story = {
  id: number;
  source: Source;
};

export type StoryItem = {
  id: number;
  children: Story[];
};

export const STORIES: StoryItem[] = [
  {
    id: 1,
    children: [
      {
        id: 11,
        source: require('assets/images/story-9.png'),
      },
    ],
  },
  {
    id: 2,
    children: [
      {
        id: 21,
        source: require('assets/images/story-8.png'),
      },
    ],
  },
  {
    id: 3,
    children: [
      {
        id: 31,
        source: require('assets/images/story-7.png'),
      },
    ],
  },
];
