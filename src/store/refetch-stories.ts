import { create } from 'zustand';

type RefetchStoriesState = {
  isRefetchStories: boolean;
};

type RefetchStoriesActions = {
  setIsRefetchStories: () => void;
  getIsRefetchStories: () => boolean;
};

const useRefetchStories = create<RefetchStoriesState & RefetchStoriesActions>(
  (set, get) => ({
    isRefetchStories: false,

    setIsRefetchStories: () =>
      set(state => ({ isRefetchStories: !state.isRefetchStories })),

    getIsRefetchStories: () => get().isRefetchStories
  })
);

export default useRefetchStories;
