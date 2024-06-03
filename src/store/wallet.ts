import { create } from 'zustand';


type WalletState = {
  connected: boolean;
};

type WalletAction = {
  setWalletConnection: (connected: boolean) => void;
};

type WalletStore = WalletState & WalletAction;

const useWalletStore = create<WalletStore>()((set) => ({
  connected: false,
  setWalletConnection: (connected) => set(() => ({
    connected,
  })),
}));

export default useWalletStore;
