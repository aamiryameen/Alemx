export const ReelsConfig = {
  gerReelsComments: '/reels/comments/',
  gerReplyReelsComments: 'reels/comments/reply/',
  likeReelsComment: '/reels/comment/like?comment_id=',
  unlikeReelsComment: '/reels/comment/unlike?comment_id=',
  createReelsComment: '/reels/comment/create',
  createReplyReelsComment: '/reels/comments/reply',
  feedReels: '/feed/reels/',
  uploadContentReel: '/reels/upload-content',
  createReel: '/reels/',
  likeReel: '/reels/like?reel_id=',
  unlikeReel: '/reels/unlike?reel_id=',
  reportReel: '/reels/report',
  myReels: '/reels/',
  deleteReel: '/reels/',
  addToArchiveReel: '/reels/archive/?reel_id=',
  saveReel: '/reels/save/'
} as const;
