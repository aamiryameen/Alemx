export const StoryConfig = {
  uploadStoriesContent: '/stories/upload-content',
  createStory: '/stories',
  getStories: '/stories',
  deleteStory: '/stories/remove',
  getUserBlockStories: '/stories/get-story-users/',
  blockAccessUser: '/stories/block-user',
  unBlockAccessUser: '/stories/unblock-user',
  feedStories: '/stories/get-following-stories-baners/',
  currentStory: '/stories/current/'
} as const;
