import { create } from 'zustand';
import type { User } from 'types/base/User';

type UserState = {
  user: User | null;
  loggedIn: boolean;
};

type UserActions = {
  setUser: (user: User | null) => void;
};

type UserStore = UserState & UserActions;

const useUser = create<UserStore>()(set => ({
  user: null,
  loggedIn: false,

  setUser: userData =>
    set(() => ({
      user: userData,
      loggedIn: !!userData,
    })),
}));

export default useUser;
