import { create } from 'zustand';

type DeeplinkParams = {
  reelId: string;
} | null;

type DeeplinkState = {
  pendingDeeplink: DeeplinkParams;
  setPendingDeeplink: (params: DeeplinkParams) => void;
  consumeDeeplink: () => void;
};

const useDeeplinkStore = create<DeeplinkState>(set => ({
  pendingDeeplink: null,

  setPendingDeeplink: params => set({ pendingDeeplink: params }),

  consumeDeeplink: () => set({ pendingDeeplink: null })
}));

export default useDeeplinkStore;
