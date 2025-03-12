export const StoryConfig = {
  uploadStoriesContent: '/stories/upload-content',
  createStory: '/stories',
  getStories: '/stories',
  deleteStory: '/stories/remove',
  getUserBlockStories: '/stories/get-story-users/',
  blockAccessUser: '/stories/block-user',
  unBlockAccessUser: '/stories/unblock-user',
  feedStories: '/stories/get-following-stories-baners/',
  currentStory: '/stories/current/',
  storyReaction: '/stories/reaction',
  likeStory: '/stories/like?story_id=',
  getStoryComments: '/stories/comments/',
  getStoryReplyComments: '/stories/reply-comment/',
  storyCreateComment: '/stories/comment',
  storyCreateReplyComment: '/stories/comment/reply',
  unlikeStory: '/stories/unlike?story_id='
} as const;
