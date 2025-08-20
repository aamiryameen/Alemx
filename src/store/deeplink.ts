import { create } from 'zustand';

type DeeplinkParams = {
  reelId: string;
} | null;

type DeeplinkState = {
  pendingDeeplink: DeeplinkParams;
  isLoadingDeeplinkReel: boolean;
  setPendingDeeplink: (params: DeeplinkParams) => void;
  setIsLoadingDeeplinkReel: (loading: boolean) => void;
  consumeDeeplink: () => void;
};

const useDeeplinkStore = create<DeeplinkState>(set => ({
  pendingDeeplink: null,
  isLoadingDeeplinkReel: false,

  setPendingDeeplink: params => set({ pendingDeeplink: params }),

  setIsLoadingDeeplinkReel: loading => set({ isLoadingDeeplinkReel: loading }),

  consumeDeeplink: () =>
    set({ pendingDeeplink: null, isLoadingDeeplinkReel: false })
}));

export default useDeeplinkStore;
