import { create } from 'zustand';
import type { User } from 'types/base/User';


type UserStore = {
  user: User | null;
  loggedIn: boolean;
  setUser: (user: User | null) => void;
};

const useUser = create<UserStore>()((set) => ({
  user: null,
  loggedIn: false,
  setUser: (userData) => set(() => ({
    user: userData,
    loggedIn: !!userData,
  })),
}));

export default useUser;
