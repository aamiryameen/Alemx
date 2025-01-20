import { create } from 'zustand';
import type { User } from 'types/base/User';

type UserState = {
  user: User | null;
  loggedIn: boolean;
  fieldLinkAuth: string;
};

type UserActions = {
  setUser: (user: User | null) => void;
  setFieldLinkAuth: (value: string) => void;
  clearFieldLinkAuth: () => void;
};

type UserStore = UserState & UserActions;

const useUser = create<UserStore>()(set => ({
  user: null,
  loggedIn: false,
  fieldLinkAuth: '',

  setUser: userData =>
    set(() => ({
      user: userData,
      loggedIn: !!userData,
    })),

  setFieldLinkAuth: value => set(() => ({ fieldLinkAuth: value })),

  clearFieldLinkAuth: () => set(() => ({ fieldLinkAuth: '' })),
}));

export default useUser;
