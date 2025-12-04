import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

interface ChapelLaneState {
  isAuth: boolean;
  jwt: string;
  isLoading: boolean;
  logo: string;
  userPhoto: string;
  username: string;
  networkError: boolean;

  setState: (args: { isAuth: boolean; jwt: string }) => void;
  setLoading: (args: { isLoading: boolean }) => void;
  setLogo: (args: { logo: string }) => void;
  setUserPhoto: (args: { userPhoto: string }) => void;
  setUsername: (args: { username: string }) => void;
  setNetworkError: (args: { networkError: boolean }) => void;
  resetState: () => void;
}

export const useChapelLaneStore = create<ChapelLaneState>()(
  devtools(
    persist(
      (set) => ({
        isAuth: false,
        jwt: "",

        setState: (args) =>
          set(() => ({
            isAuth: args.isAuth,
            jwt: args.jwt,
          })),

        isLoading: false,
        setLoading(args) {
          set(() => ({
            isLoading: args.isLoading,
          }));
        },

        logo: "",
        setLogo(args) {
          set(() => ({
            logo: args.logo,
          }));
        },

        userPhoto: "",
        setUserPhoto(args) {
          set(() => ({
            userPhoto: args.userPhoto,
          }));
        },

        username: "",
        setUsername(args) {
          set(() => ({
            username: args.username,
          }));
        },

        networkError: false,
        setNetworkError(args) {
          set(() => ({
            networkError: args.networkError,
          }));
        },

        resetState() {
          set(() => ({
            isAuth: false,
            isLoading: false,
            jwt: "",
            logo: "",
            username: "",
            userPhoto: "",
            networkError: false,
          }));
        },
      }),
      {
        name: "chapel-lane",
      }
    )
  )
);
